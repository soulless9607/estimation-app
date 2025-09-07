declare module 'vuex' {
  export interface ActionContext<S, R> {
    commit: any;
    state: S;
    dispatch: any;
    getters: any;
    rootState: R;
    rootGetters: any;
  }

  export function createStore<S>(options: any): any;
}
