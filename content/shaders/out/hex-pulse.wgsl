struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn modf2_0( x_0 : vec2<f32>,  y_0 : vec2<f32>) -> vec2<f32>
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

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
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(5.0f);
    const r_0 : vec2<f32> = vec2<f32>(1.0f, 1.7320507764816284f);
    var h_0 : vec2<f32> = r_0 * vec2<f32>(0.5f);
    var a_1 : vec2<f32> = modf2_0(uv_0, r_0) - h_0;
    var b_1 : vec2<f32> = modf2_0(uv_0 - h_0, r_0) - h_0;
    var gv_0 : vec2<f32>;
    if(((dot(a_1, a_1)) < (dot(b_1, b_1))))
    {
        gv_0 = a_1;
    }
    else
    {
        gv_0 = b_1;
    }
    var ag_0 : vec2<f32> = abs(gv_0);
    var _S2 : f32 = length(uv_0 - gv_0);
    var pulse_0 : f32 = 0.5f + 0.5f * sin(_S2 * 1.2000000476837158f - time_1 * 3.0f);
    return vec4<f32>(mix(vec3<f32>(0.019999999552965164f, 0.029999999329447746f, 0.059999998658895493f), rainbow_0(_S2 * 0.05000000074505806f + 0.5f) * vec3<f32>((0.20000000298023224f + 0.80000001192092896f * pulse_0 * pulse_0)), vec3<f32>(smoothstep(0.5f, 0.44999998807907104f, max(dot(ag_0, normalize(r_0)), ag_0.x)))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S3 : f32 = pos_0.x;
    var _S4 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S4 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S4 = pos_0.y;
    }
    var _S5 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S3, _S4), u_0.resolution_0, u_0.time_0) );
    return _S5;
}

