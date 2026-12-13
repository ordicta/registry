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

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S1 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S1, _S1, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var d_1 : f32 = length((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y));
    return vec4<f32>(rainbow_0(d_1 * 0.80000001192092896f - time_1 * 0.15000000596046448f) * vec3<f32>((0.75f + 0.25f * sin(18.0f * d_1 - time_1 * 3.0f))) * vec3<f32>(smoothstep(1.7999999523162842f, 0.20000000298023224f, d_1)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S2 : f32 = pos_0.x;
    var _S3 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S3 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S3 = pos_0.y;
    }
    var _S4 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S2, _S3), u_0.resolution_0, u_0.time_0) );
    return _S4;
}

