struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S2 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S2, _S2, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var p_1 : vec2<f32> = fragCoord_0 / vec2<f32>(res_0.y) * vec2<f32>(8.0f) + vec2<f32>(time_1 * 0.20000000298023224f, 0.0f);
    var ip_0 : vec2<f32> = floor(p_1);
    var fp_0 : vec2<f32> = fract(p_1) - vec2<f32>(0.5f);
    var _S3 : f32 = hash21_0(ip_0);
    if((_S3 > 0.5f))
    {
        fp_0[i32(0)] = - fp_0.x;
    }
    var c_1 : vec2<f32>;
    if(((fp_0.x) > (- fp_0.y)))
    {
        c_1 = vec2<f32>(0.5f, 0.5f);
    }
    else
    {
        c_1 = vec2<f32>(-0.5f, -0.5f);
    }
    var q_2 : vec2<f32> = fp_0 - c_1;
    return vec4<f32>(mix(vec3<f32>(0.05000000074505806f, 0.059999998658895493f, 0.10000000149011612f), rainbow_0(_S3 * 0.30000001192092896f + 0.55000001192092896f) * vec3<f32>((0.60000002384185791f + 0.40000000596046448f * step(0.5f, fract(atan2(q_2.y, q_2.x) * 2.0f / 3.1415927410125732f * 2.0f - time_1 * 1.5f)))), vec3<f32>(smoothstep(0.11999999731779099f, 0.079999998211860657f, abs(length(q_2) - 0.5f)))), 1.0f);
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

