struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = fragCoord_0 / vec2<f32>(res_0.y) * vec2<f32>(4.0f);
    var _S1 : f32 = uv_0.x;
    var _S2 : f32 = uv_0.y;
    const _S3 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return vec4<f32>(palette_0((sin(_S1 + time_1) + sin(_S2 * 0.80000001192092896f + time_1 * 1.2999999523162842f) + sin((_S1 + _S2) * 0.69999998807907104f + time_1 * 0.69999998807907104f) + sin(length(uv_0 - vec2<f32>(2.0f + sin(time_1 * 0.5f) * 2.0f, 2.0f + cos(time_1 * 0.30000001192092896f) * 2.0f)) * 2.0f - time_1)) * 0.25f, _S3, _S3, vec3<f32>(1.0f, 0.69999998807907104f, 0.40000000596046448f), vec3<f32>(0.0f, 0.15000000596046448f, 0.20000000298023224f)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S4 : f32 = pos_0.x;
    var _S5 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S5 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    var _S6 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S4, _S5), u_0.resolution_0, u_0.time_0) );
    return _S6;
}

