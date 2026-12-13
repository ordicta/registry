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

fn vnoise_0( p_1 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(p_1);
    var f_0 : vec2<f32> = fract(p_1);
    var u_1 : vec2<f32> = f_0 * f_0 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_0);
    var _S2 : f32 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2<f32>(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_0 + vec2<f32>(1.0f, 1.0f)), _S2), u_1.y);
}

fn rot_0( p_2 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S3 : f32 = p_2.x;
    var _S4 : f32 = p_2.y;
    return vec2<f32>(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

fn fbm_0( p_3 : vec2<f32>) -> f32
{
    var _S5 : vec2<f32> = p_3;
    var i_1 : i32 = i32(0);
    var a_1 : f32 = 0.5f;
    var s_1 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_2 : f32 = s_1 + a_1 * vnoise_0(_S5);
        var _S6 : vec2<f32> = rot_0(_S5, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_2 : f32 = a_1 * 0.5f;
        var _S7 : i32 = i_1 + i32(1);
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S8 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S8 / (vec3<f32>(1.0f) + _S8);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(1.2999999523162842f);
    uv_0[i32(1)] = uv_0[i32(1)] * 1.6000000238418579f;
    var r_0 : f32 = length(uv_0);
    var a_3 : f32 = atan2(uv_0.y, uv_0.x) + time_1 * 0.05000000074505806f;
    var arms_0 : f32 = 0.5f + 0.5f * cos(2.0f * (a_3 - 2.2000000476837158f * log(r_0 + 0.0010000000474974513f)));
    var n_0 : f32 = fbm_0(vec2<f32>(a_3 * 2.0f, r_0 * 6.0f) + vec2<f32>(0.0f, - time_1 * 0.05000000074505806f));
    var _S9 : f32 = - r_0;
    return vec4<f32>(gammaOut_0(tonemap_0(((vec3<f32>(0.55000001192092896f, 0.64999997615814209f, 1.0f) * vec3<f32>(pow(arms_0, 3.0f)) * vec3<f32>(n_0) * vec3<f32>(exp(_S9 * 2.2000000476837158f)) * vec3<f32>(2.5f) + vec3<f32>(1.0f, 0.85000002384185791f, 0.60000002384185791f) * vec3<f32>(exp(_S9 * 9.0f)) * vec3<f32>(1.5f)) * vec3<f32>((1.0f - 0.60000002384185791f * smoothstep(0.44999998807907104f, 0.60000002384185791f, n_0) * arms_0)) + vec3<f32>((step(0.99599999189376831f, hash21_0(floor(fragCoord_0))) * 0.69999998807907104f))) * vec3<f32>(1.3999999761581421f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}

