-- Datos de prueba para proyectos de estimación

-- Proyecto 1: Aplicación E-commerce
INSERT INTO projects (id, name, client_name, currency) VALUES 
    ('550e8400-e29b-41d4-a716-446655440001', 'E-commerce Platform', 'TechCorp S.A.S.', 'COP');

-- Elementos del proyecto E-commerce
INSERT INTO estimate_items (project_id, description, category, quantity, unit_cost, tax_rate, margin, contingency) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'Análisis y diseño de arquitectura', 'Desarrollo', 40, 80000, 0.19, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440001', 'Desarrollo de Frontend React', 'Desarrollo', 120, 75000, 0.19, 0.12, 0.08),
    ('550e8400-e29b-41d4-a716-446655440001', 'Desarrollo de Backend API', 'Desarrollo', 100, 85000, 0.19, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440001', 'Diseño UI/UX completo', 'Diseño', 60, 65000, 0.19, 0.10, 0.05),
    ('550e8400-e29b-41d4-a716-446655440001', 'Integración de pagos', 'Desarrollo', 30, 90000, 0.19, 0.20, 0.15),
    ('550e8400-e29b-41d4-a716-446655440001', 'Testing automatizado', 'Testing', 40, 70000, 0.19, 0.10, 0.10),
    ('550e8400-e29b-41d4-a716-446655440001', 'Configuración servidor AWS', 'Infraestructura', 20, 95000, 0.19, 0.18, 0.12),
    ('550e8400-e29b-41d4-a716-446655440001', 'Licencia SSL certificado', 'Software', 1, 250000, 0.19, 0.05, 0.00),
    ('550e8400-e29b-41d4-a716-446655440001', 'Gestión de proyecto', 'Gestión', 50, 60000, 0.19, 0.08, 0.05),
    ('550e8400-e29b-41d4-a716-446655440001', 'Documentación técnica', 'Gestión', 25, 55000, 0.19, 0.10, 0.05);

-- Proyecto 2: Sistema CRM Empresarial  
INSERT INTO projects (id, name, client_name, currency) VALUES 
    ('550e8400-e29b-41d4-a716-446655440002', 'Sistema CRM Empresarial', 'Innovate Solutions Ltd.', 'USD');

-- Elementos del proyecto CRM
INSERT INTO estimate_items (project_id, description, category, quantity, unit_cost, tax_rate, margin, contingency) VALUES
    ('550e8400-e29b-41d4-a716-446655440002', 'Análisis de requerimientos', 'Consultoría', 30, 120, 0.00, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440002', 'Desarrollo módulo de contactos', 'Desarrollo', 80, 95, 0.00, 0.12, 0.08),
    ('550e8400-e29b-41d4-a716-446655440002', 'Desarrollo módulo de ventas', 'Desarrollo', 100, 100, 0.00, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440002', 'Dashboard y reportes', 'Desarrollo', 60, 90, 0.00, 0.12, 0.08),
    ('550e8400-e29b-41d4-a716-446655440002', 'Integración con APIs externas', 'Desarrollo', 40, 110, 0.00, 0.18, 0.12),
    ('550e8400-e29b-41d4-a716-446655440002', 'Diseño de interfaces', 'Diseño', 50, 85, 0.00, 0.10, 0.05),
    ('550e8400-e29b-41d4-a716-446655440002', 'Testing de integración', 'Testing', 35, 80, 0.00, 0.10, 0.08),
    ('550e8400-e29b-41d4-a716-446655440002', 'Migración de datos', 'Desarrollo', 25, 130, 0.00, 0.20, 0.15),
    ('550e8400-e29b-41d4-a716-446655440002', 'Capacitación usuarios', 'Capacitación', 20, 75, 0.00, 0.08, 0.05),
    ('550e8400-e29b-41d4-a716-446655440002', 'Soporte post-lanzamiento', 'Soporte', 30, 70, 0.00, 0.10, 0.05);

-- Proyecto 3: App Móvil Logística
INSERT INTO projects (id, name, client_name, currency) VALUES 
    ('550e8400-e29b-41d4-a716-446655440003', 'App Móvil Logística', 'LogiTrans Colombia', 'COP');

-- Elementos del proyecto App Móvil
INSERT INTO estimate_items (project_id, description, category, quantity, unit_cost, tax_rate, margin, contingency) VALUES
    ('550e8400-e29b-41d4-a716-446655440003', 'Prototipo y wireframes', 'Diseño', 25, 70000, 0.19, 0.12, 0.08),
    ('550e8400-e29b-41d4-a716-446655440003', 'Desarrollo app iOS', 'Desarrollo', 90, 85000, 0.19, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440003', 'Desarrollo app Android', 'Desarrollo', 85, 80000, 0.19, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440003', 'Backend API REST', 'Desarrollo', 70, 90000, 0.19, 0.18, 0.12),
    ('550e8400-e29b-41d4-a716-446655440003', 'Integración GPS y mapas', 'Desarrollo', 35, 95000, 0.19, 0.20, 0.15),
    ('550e8400-e29b-41d4-a716-446655440003', 'Sistema notificaciones push', 'Desarrollo', 20, 75000, 0.19, 0.12, 0.08),
    ('550e8400-e29b-41d4-a716-446655440003', 'Testing en dispositivos', 'Testing', 40, 65000, 0.19, 0.10, 0.08),
    ('550e8400-e29b-41d4-a716-446655440003', 'Publicación en stores', 'Gestión', 10, 200000, 0.19, 0.05, 0.02),
    ('550e8400-e29b-41d4-a716-446655440003', 'Servidor dedicado', 'Hardware', 1, 1500000, 0.19, 0.08, 0.05);

-- Proyecto 4: Sitio Web Corporativo (pequeño)
INSERT INTO projects (id, name, client_name, currency) VALUES 
    ('550e8400-e29b-41d4-a716-446655440004', 'Sitio Web Corporativo', 'Abogados & Asociados', 'COP');

-- Elementos del proyecto Web Corporativo
INSERT INTO estimate_items (project_id, description, category, quantity, unit_cost, tax_rate, margin, contingency) VALUES
    ('550e8400-e29b-41d4-a716-446655440004', 'Diseño visual y branding', 'Diseño', 30, 60000, 0.19, 0.15, 0.08),
    ('550e8400-e29b-41d4-a716-446655440004', 'Desarrollo frontend responsive', 'Desarrollo', 50, 65000, 0.19, 0.12, 0.08),
    ('550e8400-e29b-41d4-a716-446655440004', 'CMS WordPress personalizado', 'Desarrollo', 25, 70000, 0.19, 0.10, 0.05),
    ('550e8400-e29b-41d4-a716-446655440004', 'Optimización SEO', 'Desarrollo', 15, 80000, 0.19, 0.15, 0.10),
    ('550e8400-e29b-41d4-a716-446655440004', 'Formulario de contacto', 'Desarrollo', 8, 45000, 0.19, 0.10, 0.05),
    ('550e8400-e29b-41d4-a716-446655440004', 'Hosting y dominio (anual)', 'Software', 1, 400000, 0.19, 0.05, 0.00),
    ('550e8400-e29b-41d4-a716-446655440004', 'Capacitación CMS', 'Capacitación', 8, 50000, 0.19, 0.08, 0.03);

-- Insertar datos adicionales para testing
INSERT INTO projects (id, name, client_name, currency) VALUES 
    ('550e8400-e29b-41d4-a716-446655440005', 'Proyecto Demo Vacío', 'Cliente Test', 'EUR');

-- Proyecto sin elementos para testing de casos edge

-- Verificación de datos insertados
DO $$
DECLARE
    project_count INTEGER;
    item_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO project_count FROM projects;
    SELECT COUNT(*) INTO item_count FROM estimate_items;
    
    RAISE NOTICE 'Datos de prueba insertados correctamente:';
    RAISE NOTICE '- Proyectos: %', project_count;
    RAISE NOTICE '- Items: %', item_count;
    
    -- Mostrar totales por proyecto
    RAISE NOTICE 'Totales por proyecto:';
    FOR r IN 
        SELECT project_name, currency, subtotal, grand_total, items_count 
        FROM project_totals 
        ORDER BY project_name
    LOOP
        RAISE NOTICE '- %: % % (% items)', r.project_name, r.grand_total, r.currency, r.items_count;
    END LOOP;
END $$;