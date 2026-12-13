struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

fn palette_0( t_0 : f32,  a_1 : vec3<f32>,  b_0 : vec3<f32>,  c_1 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_1 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_1 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S3 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = rot_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), time_1 * 0.20000000298023224f);
    var r_0 : f32 = length(uv_0);
    var z_0 : f32 = 0.40000000596046448f / r_0 + time_1 * 0.80000001192092896f;
    return vec4<f32>(rainbow_0(z_0 * 0.10000000149011612f) * vec3<f32>((0.60000002384185791f + 0.40000000596046448f * ((step(0.5f, fract(z_0)) * 2.0f - 1.0f) * (step(0.5f, fract(atan2(uv_0.y, uv_0.x) / 6.2831854820251465f * 8.0f)) * 2.0f - 1.0f)))) * vec3<f32>(smoothstep(0.0f, 0.60000002384185791f, r_0)), 1.0f);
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

