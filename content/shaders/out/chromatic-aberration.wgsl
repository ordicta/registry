struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn caScene_0( p_0 : vec2<f32>,  t_0 : f32) -> vec3<f32>
{
    var r_0 : f32 = length(p_0);
    var _S1 : vec2<f32> = vec2<f32>(0.5f);
    var g_0 : vec2<f32> = abs(fract(p_0 * vec2<f32>(2.0f) + _S1) - _S1);
    return mix(vec3<f32>(0.039999999105930328f, 0.039999999105930328f, 0.059999998658895493f) + vec3<f32>(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f) * vec3<f32>(smoothstep(0.059999998658895493f, 0.0f, abs(fract(r_0 * 4.0f - t_0 * 0.30000001192092896f) - 0.5f) - 0.30000001192092896f)) * vec3<f32>(0.80000001192092896f), vec3<f32>(1.0f, 0.80000001192092896f, 0.20000000298023224f), vec3<f32>((step(0.5f, fract(atan2(p_0.y, p_0.x) / 6.2831854820251465f * 24.0f + t_0 * 0.05000000074505806f)) * smoothstep(0.20000000298023224f, 0.25f, r_0) * smoothstep(1.6000000238418579f, 1.5f, r_0) * 0.34999999403953552f))) + vec3<f32>((smoothstep(0.029999999329447746f, 0.0f, min(g_0.x, g_0.y)) * 0.25f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = fragCoord_0 / res_0;
    var _S2 : vec2<f32> = vec2<f32>(2.0f);
    var _S3 : vec2<f32> = vec2<f32>(res_0.y);
    var p_1 : vec2<f32> = (_S2 * fragCoord_0 - res_0) / _S3;
    var fromC_0 : vec2<f32> = uv_0 - vec2<f32>(0.5f);
    var col_0 : vec3<f32>;
    var _S4 : vec2<f32> = fromC_0 * vec2<f32>(((0.02500000037252903f + 0.019999999552965164f * sin(time_1 * 0.69999998807907104f)) * dot(fromC_0, fromC_0) * 4.0f));
    col_0[i32(0)] = caScene_0((_S2 * (uv_0 + _S4) * res_0 - res_0) / _S3, time_1).x;
    col_0[i32(1)] = caScene_0(p_1, time_1).y;
    col_0[i32(2)] = caScene_0((_S2 * (uv_0 - _S4) * res_0 - res_0) / _S3, time_1).z;
    return vec4<f32>(col_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S5 : f32 = pos_0.x;
    var _S6 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S6 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S6 = pos_0.y;
    }
    var _S7 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S5, _S6), u_0.resolution_0, u_0.time_0) );
    return _S7;
}

