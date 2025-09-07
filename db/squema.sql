-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabla de proyectos
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    client_name TEXT,
    currency TEXT NOT NULL DEFAULT 'COP',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabla de elementos de estimación
CREATE TABLE estimate_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    category TEXT,
    quantity NUMERIC NOT NULL CHECK (quantity >= 0),
    unit_cost NUMERIC NOT NULL CHECK (unit_cost >= 0),
    tax_rate NUMERIC NOT NULL DEFAULT 0.19, -- IVA 19%
    margin NUMERIC NOT NULL DEFAULT 0.10, -- Margen 10%
    contingency NUMERIC NOT NULL DEFAULT 0.05, -- Contingencia 5%
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX idx_estimate_items_project_id ON estimate_items(project_id);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_estimate_items_category ON estimate_items(category);

-- Vista para totales calculados (facilita las consultas desde el frontend)
CREATE VIEW project_totals AS
SELECT
    p.id as project_id,
    p.name as project_name,
    p.client_name,
    p.currency,
    COALESCE(SUM(i.quantity * i.unit_cost), 0) as subtotal,
    COALESCE(SUM((i.quantity * i.unit_cost) * i.tax_rate), 0) as tax_total,
    COALESCE(SUM((i.quantity * i.unit_cost) * i.margin), 0) as margin_total,
    COALESCE(SUM((i.quantity * i.unit_cost) * i.contingency), 0) as contingency_total,
    COALESCE(SUM(
        (i.quantity * i.unit_cost) + 
        ((i.quantity * i.unit_cost) * i.tax_rate) + 
        ((i.quantity * i.unit_cost) * i.margin) + 
        ((i.quantity * i.unit_cost) * i.contingency)
    ), 0) as grand_total,
    COUNT(i.id) as items_count
FROM projects p
LEFT JOIN estimate_items i ON i.project_id = p.id
GROUP BY p.id, p.name, p.client_name, p.currency;

-- Vista detallada de items con totales calculados por línea
CREATE VIEW estimate_items_detailed AS
SELECT
    i.*,
    (i.quantity * i.unit_cost) as line_subtotal,
    ((i.quantity * i.unit_cost) * i.tax_rate) as line_tax,
    ((i.quantity * i.unit_cost) * i.margin) as line_margin,
    ((i.quantity * i.unit_cost) * i.contingency) as line_contingency,
    (
        (i.quantity * i.unit_cost) + 
        ((i.quantity * i.unit_cost) * i.tax_rate) + 
        ((i.quantity * i.unit_cost) * i.margin) + 
        ((i.quantity * i.unit_cost) * i.contingency)
    ) as line_total,
    p.name as project_name,
    p.currency as project_currency
FROM estimate_items i
JOIN projects p ON p.id = i.project_id;

-- Función para actualizar timestamps automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar timestamps
CREATE TRIGGER update_projects_updated_at 
    BEFORE UPDATE ON projects 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_estimate_items_updated_at 
    BEFORE UPDATE ON estimate_items 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Comentarios para documentación
COMMENT ON TABLE projects IS 'Tabla principal de proyectos de estimación';
COMMENT ON TABLE estimate_items IS 'Elementos individuales de cada estimación';
COMMENT ON VIEW project_totals IS 'Vista con totales calculados por proyecto';
COMMENT ON VIEW estimate_items_detailed IS 'Vista detallada de items con cálculos por línea';

COMMENT ON COLUMN projects.currency IS 'Moneda del proyecto (COP, USD, EUR, etc.)';
COMMENT ON COLUMN estimate_items.tax_rate IS 'Tasa de impuesto (0.19 = 19%)';
COMMENT ON COLUMN estimate_items.margin IS 'Margen de ganancia (0.10 = 10%)';
COMMENT ON COLUMN estimate_items.contingency IS 'Contingencia (0.05 = 5%)';

-- Insertar tipos de categorías comunes (opcional, para referencia)
CREATE TABLE IF NOT EXISTS item_categories (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO item_categories (name, description) VALUES 
    ('Desarrollo', 'Tareas de desarrollo de software'),
    ('Diseño', 'Tareas de diseño UI/UX'),
    ('Testing', 'Pruebas y control de calidad'),
    ('Infraestructura', 'Configuración y despliegue'),
    ('Gestión', 'Gestión de proyecto y coordinación'),
    ('Hardware', 'Equipos y componentes físicos'),
    ('Software', 'Licencias y herramientas de software'),
    ('Consultoría', 'Servicios de consultoría'),
    ('Capacitación', 'Entrenamiento y formación'),
    ('Soporte', 'Soporte técnico y mantenimiento')
ON CONFLICT (name) DO NOTHING;