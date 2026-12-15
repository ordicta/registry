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

fn grad2_0( c_0 : vec2<f32>) -> vec2<f32>
{
    var a_0 : f32 = hash21_0(c_0) * 6.2831854820251465f;
    return vec2<f32>(cos(a_0), sin(a_0));
}

fn perlin2_0( p_1 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(p_1);
    var f_0 : vec2<f32> = fract(p_1);
    var u_1 : vec2<f32> = f_0 * f_0 * f_0 * (f_0 * (f_0 * vec2<f32>(6.0f) - vec2<f32>(15.0f)) + vec2<f32>(10.0f));
    const _S2 : vec2<f32> = vec2<f32>(1.0f, 0.0f);
    const _S3 : vec2<f32> = vec2<f32>(0.0f, 1.0f);
    const _S4 : vec2<f32> = vec2<f32>(1.0f, 1.0f);
    var _S5 : f32 = u_1.x;
    return mix(mix(dot(grad2_0(i_0), f_0), dot(grad2_0(i_0 + _S2), f_0 - _S2), _S5), mix(dot(grad2_0(i_0 + _S3), f_0 - _S3), dot(grad2_0(i_0 + _S4), f_0 - _S4), _S5), u_1.y) * 0.70709997415542603f + 0.5f;
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var n_0 : f32 = perlin2_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(3.0f) + vec2<f32>(time_1 * 0.15000000596046448f, 0.0f));
    var _S6 : f32 = n_0 * 10.0f;
    var lw_0 : f32 = (fwidth((_S6)));
    return vec4<f32>(gammaOut_0(mix(vec3<f32>(n_0, n_0, n_0), mix(vec3<f32>(0.079999998211860657f, 0.11999999731779099f, 0.30000001192092896f), vec3<f32>(0.94999998807907104f, 0.75f, 0.34999999403953552f), vec3<f32>(smoothstep(0.25f, 0.75f, n_0))), vec3<f32>(0.64999997615814209f)) * vec3<f32>(smoothstep(0.0f, lw_0 * 1.5f, abs(fract(_S6) - 0.5f) - 0.46000000834465027f + lw_0))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S7 : f32 = pos_0.x;
    var _S8 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S8 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    var _S9 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S7, _S8), u_0.resolution_0, u_0.time_0) );
    return _S9;
}

