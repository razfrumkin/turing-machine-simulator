//! The only module that talks to JavaScript.

use tsify::{Ts, Tsify};
use wasm_bindgen::prelude::{JsError, wasm_bindgen};

use crate::info::CompilerInfo;

#[wasm_bindgen(js_name = compilerInfo)]
pub fn compiler_info() -> Result<Ts<CompilerInfo>, JsError> {
    Ok(CompilerInfo::current().into_ts()?)
}
