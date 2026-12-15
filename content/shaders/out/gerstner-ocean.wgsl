struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn gammaOut_0( c_0 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_0), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn gerstner_0( p_0 : vec2<f32>,  t_0 : f32,  n_0 : ptr<function, vec3<f32>>,  foam_0 : ptr<function, f32>) -> vec3<f32>
{
    var _S1 : vec3<f32> = vec3<f32>(p_0.x, 0.0f, p_0.y);
    const _S2 : vec3<f32> = vec3<f32>(1.0f, 0.0f, 0.0f);
    const _S3 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 1.0f);
    var i_0 : i32 = i32(0);
    var pos_0 : vec3<f32> = _S1;
    var tang_0 : vec3<f32> = _S2;
    var bin_0 : vec3<f32> = _S3;
    var jac_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(4)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var _S4 : f32 = fi_0 * 0.69999998807907104f;
        var _S5 : f32 = _S4 + 0.30000001192092896f;
        var dir_0 : vec2<f32> = normalize(vec2<f32>(cos(_S5), sin(_S5)));
        var k_0 : f32 = 6.2831854820251465f / (6.0f / (1.0f + fi_0 * 0.80000001192092896f));
        var amp_0 : f32 = 0.31999999284744263f / (1.0f + _S4);
        var ph_0 : f32 = k_0 * dot(dir_0, p_0) - sqrt(9.8000001907348633f * k_0) * t_0 * 0.80000001192092896f;
        var c_1 : f32 = cos(ph_0);
        var s_0 : f32 = sin(ph_0);
        var _S6 : f32 = dir_0.x;
        var _S7 : f32 = dir_0.y;
        var pos_1 : vec3<f32> = pos_0 + vec3<f32>(_S6 * 0.69999998807907104f * amp_0 * c_1, amp_0 * s_0, _S7 * 0.69999998807907104f * amp_0 * c_1);
        var _S8 : f32 = - _S6;
        var _S9 : f32 = _S8 * _S7 * 0.69999998807907104f * k_0 * amp_0 * s_0;
        var tang_1 : vec3<f32> = tang_0 + vec3<f32>(_S8 * _S6 * 0.69999998807907104f * k_0 * amp_0 * s_0, _S6 * k_0 * amp_0 * c_1, _S9);
        var bin_1 : vec3<f32> = bin_0 + vec3<f32>(_S9, _S7 * k_0 * amp_0 * c_1, - _S7 * _S7 * 0.69999998807907104f * k_0 * amp_0 * s_0);
        var jac_1 : f32 = jac_0 + 0.69999998807907104f * k_0 * amp_0 * s_0;
        i_0 = i_0 + i32(1);
        pos_0 = pos_1;
        tang_0 = tang_1;
        bin_0 = bin_1;
        jac_0 = jac_1;
    }
    (*n_0) = normalize(cross(bin_0, tang_0));
    (*foam_0) = jac_0;
    return pos_0;
}

fn hash21_0( p_1 : vec2<f32>) -> f32
{
    var _S10 : f32 = p_1.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S10, p_1.y, _S10) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn vnoise_0( p_2 : vec2<f32>) -> f32
{
    var i_1 : vec2<f32> = floor(p_2);
    var f_0 : vec2<f32> = fract(p_2);
    var u_1 : vec2<f32> = f_0 * f_0 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_0);
    var _S11 : f32 = u_1.x;
    return mix(mix(hash21_0(i_1), hash21_0(i_1 + vec2<f32>(1.0f, 0.0f)), _S11), mix(hash21_0(i_1 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_1 + vec2<f32>(1.0f, 1.0f)), _S11), u_1.y);
}

fn rot_0( p_3 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_2 : f32 = cos(a_0);
    var s_1 : f32 = sin(a_0);
    var _S12 : f32 = p_3.x;
    var _S13 : f32 = p_3.y;
    return vec2<f32>(c_2 * _S12 - s_1 * _S13, s_1 * _S12 + c_2 * _S13);
}

fn fbm_0( p_4 : vec2<f32>) -> f32
{
    var _S14 : vec2<f32> = p_4;
    var i_2 : i32 = i32(0);
    var a_1 : f32 = 0.5f;
    var s_2 : f32 = 0.0f;
    loop
    {
        if((i_2 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_3 : f32 = s_2 + a_1 * vnoise_0(_S14);
        var _S15 : vec2<f32> = rot_0(_S14, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_2 : f32 = a_1 * 0.5f;
        var _S16 : i32 = i_2 + i32(1);
        _S14 = _S15;
        i_2 = _S16;
        a_1 = a_2;
        s_2 = s_3;
    }
    return s_2;
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, 2.4000000953674316f, 0.0f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0.x, uv_0.y - 0.2199999988079071f, 1.2000000476837158f));
    var sun_0 : vec3<f32> = normalize(vec3<f32>(0.30000001192092896f, 0.34999999403953552f, 1.0f));
    const _S17 : vec3<f32> = vec3<f32>(0.80000001192092896f, 0.85000002384185791f, 0.89999997615814209f);
    const _S18 : vec3<f32> = vec3<f32>(0.25f, 0.5f, 0.85000002384185791f);
    var _S19 : f32 = rd_0.y;
    var sky_0 : vec3<f32> = mix(_S17, _S18, vec3<f32>(saturate(_S19 * 2.0f))) + vec3<f32>(1.0f, 0.89999997615814209f, 0.69999998807907104f) * vec3<f32>(pow(saturate(dot(rd_0, sun_0)), 200.0f));
    if((_S19 > -0.004999999888241291f))
    {
        return vec4<f32>(gammaOut_0(sky_0), 1.0f);
    }
    var prev_0 : f32 = 0.0f;
    var p_5 : vec3<f32> = ro_0;
    var i_3 : i32 = i32(0);
    var t_1 : f32 = 0.0f;
    loop
    {
        if((i_3 < i32(80)))
        {
        }
        else
        {
            break;
        }
        var p_6 : vec3<f32> = ro_0 + rd_0 * vec3<f32>(t_1);
        var n_1 : vec3<f32>;
        var f_1 : f32;
        var diff_0 : f32 = p_6.y - gerstner_0(p_6.xz, time_1, &(n_1), &(f_1)).y;
        if((diff_0 < 0.0f))
        {
            var t_2 : f32 = prev_0 + (t_1 - prev_0) * 0.5f;
            p_5 = ro_0 + rd_0 * vec3<f32>(t_2);
            t_1 = t_2;
            break;
        }
        var t_3 : f32 = t_1 + max(diff_0 * 0.5f, 0.019999999552965164f + t_1 * 0.0099999997764825821f);
        var _S20 : i32 = i_3 + i32(1);
        prev_0 = t_1;
        t_1 = t_3;
        p_5 = p_6;
        i_3 = _S20;
    }
    var _S21 : vec2<f32> = p_5.xz;
    var n_2 : vec3<f32>;
    var foam_1 : f32;
    var _S22 : vec3<f32> = gerstner_0(_S21, time_1, &(n_2), &(foam_1));
    var v_0 : vec3<f32> = - rd_0;
    return vec4<f32>(gammaOut_0(mix(mix(mix(vec3<f32>(0.0f, 0.18000000715255737f, 0.2800000011920929f) + vec3<f32>(0.0f, 0.25f, 0.25f) * vec3<f32>(saturate(p_5.y * 0.80000001192092896f + 0.30000001192092896f)), mix(_S17, _S18, vec3<f32>(saturate(reflect(rd_0, n_2).y * 2.0f))), vec3<f32>((0.019999999552965164f + 0.98000001907348633f * pow(1.0f - saturate(dot(n_2, v_0)), 5.0f)))) + vec3<f32>(pow(saturate(dot(reflect(- sun_0, n_2), v_0)), 180.0f)) * vec3<f32>(1.0f, 0.94999998807907104f, 0.80000001192092896f) * vec3<f32>(2.0f), vec3<f32>(0.89999997615814209f, 0.94999998807907104f, 0.94999998807907104f), vec3<f32>((smoothstep(0.55000001192092896f, 0.94999998807907104f, foam_1 + 0.15000000596046448f * fbm_0(_S21 * vec2<f32>(3.0f))) * 0.80000001192092896f))), sky_0, vec3<f32>((1.0f - exp(-0.0020000000949949026f * t_1 * t_1))))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_2 : vec4<f32>) -> pixelOutput_0
{
    var _S23 : f32 = pos_2.x;
    var _S24 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S24 = u_0.resolution_0.y - pos_2.y;
    }
    else
    {
        _S24 = pos_2.y;
    }
    var _S25 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S23, _S24), u_0.resolution_0, u_0.time_0) );
    return _S25;
}

