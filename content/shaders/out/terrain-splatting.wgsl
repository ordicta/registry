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

fn terrH_0( p_4 : vec2<f32>) -> f32
{
    return fbm_0(p_4 * vec2<f32>(0.34999999403953552f)) * 3.2000000476837158f + fbm_0(p_4 * vec2<f32>(1.2999999523162842f)) * 0.5f - 1.3999999761581421f;
}

fn splatMat_0( p_5 : vec2<f32>,  k_0 : i32) -> vec3<f32>
{
    if(k_0 == i32(0))
    {
        return mix(vec3<f32>(0.75999999046325684f, 0.68000000715255737f, 0.44999998807907104f), vec3<f32>(0.87999999523162842f, 0.81999999284744263f, 0.60000002384185791f), vec3<f32>(vnoise_0(p_5 * vec2<f32>(18.0f))));
    }
    if(k_0 == i32(1))
    {
        return mix(vec3<f32>(0.18000000715255737f, 0.36000001430511475f, 0.10000000149011612f), vec3<f32>(0.36000001430511475f, 0.51999998092651367f, 0.15999999642372131f), vec3<f32>(vnoise_0(p_5 * vec2<f32>(30.0f)))) * vec3<f32>((0.85000002384185791f + 0.30000001192092896f * vnoise_0(p_5 * vec2<f32>(4.0f))));
    }
    if(k_0 == i32(2))
    {
        return mix(vec3<f32>(0.2800000011920929f, 0.25f, 0.23000000417232513f), vec3<f32>(0.55000001192092896f, 0.5f, 0.44999998807907104f), vec3<f32>(fbm_0(p_5 * vec2<f32>(6.0f) + vec2<f32>(fbm_0(p_5 * vec2<f32>(2.0f))))));
    }
    return mix(vec3<f32>(0.85000002384185791f, 0.87999999523162842f, 0.94999998807907104f), vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(vnoise_0(p_5 * vec2<f32>(12.0f))));
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var _S8 : f32 = time_1 * 0.60000002384185791f;
    var _S9 : f32 = time_1 * 0.40000000596046448f;
    var ro_0 : vec3<f32> = vec3<f32>(_S8, 3.2000000476837158f, _S9);
    ro_0[i32(1)] = max(3.2000000476837158f, terrH_0(vec2<f32>(_S8, _S9)) + 1.5f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0.x, uv_0.y - 0.34999999403953552f, 1.2999999523162842f));
    var sun_0 : vec3<f32> = normalize(vec3<f32>(0.5f, 0.69999998807907104f, -0.30000001192092896f));
    var sky_0 : vec3<f32> = mix(vec3<f32>(0.80000001192092896f, 0.85000002384185791f, 0.92000001668930054f), vec3<f32>(0.34999999403953552f, 0.55000001192092896f, 0.85000002384185791f), vec3<f32>(saturate(rd_0.y * 2.0f)));
    var i_2 : i32 = i32(0);
    var t_0 : f32 = 0.05000000074505806f;
    loop
    {
        if((i_2 < i32(110)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var p_6 : vec3<f32> = ro_0 + rd_0 * vec3<f32>(t_0);
        var h_0 : f32 = p_6.y - terrH_0(p_6.xz);
        if((h_0 < (0.0020000000949949026f * t_0)))
        {
            hit_0 = 1.0f;
            break;
        }
        var t_1 : f32 = t_0 + (h_0 * 0.40000000596046448f + 0.004999999888241291f * t_0);
        if((t_1 > 50.0f))
        {
            hit_0 = 0.0f;
            t_0 = t_1;
            break;
        }
        i_2 = i_2 + i32(1);
        t_0 = t_1;
    }
    var col_0 : vec3<f32>;
    if((hit_0 > 0.5f))
    {
        var p_7 : vec3<f32> = ro_0 + rd_0 * vec3<f32>(t_0);
        var _S10 : vec2<f32> = p_7.xz;
        const _S11 : vec2<f32> = vec2<f32>(0.029999999329447746f, 0.0f);
        const _S12 : vec2<f32> = vec2<f32>(0.0f, 0.029999999329447746f);
        var n_0 : vec3<f32> = normalize(vec3<f32>(terrH_0(_S10 - _S11) - terrH_0(_S10 + _S11), 0.059999998658895493f, terrH_0(_S10 - _S12) - terrH_0(_S10 + _S12)));
        var h_1 : f32 = p_7.y;
        var w0_0 : f32 = smoothstep(-0.20000000298023224f, -0.69999998807907104f, h_1);
        var w3_0 : f32 = smoothstep(1.0f, 1.6000000238418579f, h_1);
        var w2_0 : f32 = smoothstep(0.11999999731779099f, 0.30000001192092896f, 1.0f - n_0.y);
        var w_0 : vec4<f32> = vec4<f32>(w0_0, 1.0f, w2_0, w3_0);
        var _S13 : f32 = 1.0f - w3_0;
        w_0[i32(1)] = w_0[i32(1)] * ((1.0f - w0_0) * _S13);
        w_0[i32(0)] = w_0[i32(0)] * ((1.0f - w2_0) * _S13);
        var _S14 : vec4<f32> = w_0 * w_0 * w_0;
        var _S15 : vec4<f32> = _S14 / vec4<f32>(max(_S14.x + _S14.y + _S14.z + _S14.w, 9.9999997473787516e-05f));
        w_0 = _S15;
        col_0 = mix((splatMat_0(_S10, i32(0)) * vec3<f32>(_S15.x) + splatMat_0(_S10, i32(1)) * vec3<f32>(_S15.y) + splatMat_0(_S10, i32(2)) * vec3<f32>(_S15.z) + splatMat_0(_S10, i32(3)) * vec3<f32>(_S15.w)) * vec3<f32>((0.30000001192092896f + 0.80000001192092896f * saturate(dot(n_0, sun_0)))), sky_0, vec3<f32>((1.0f - exp(-0.0030000000260770321f * t_0 * t_0))));
    }
    else
    {
        col_0 = sky_0;
    }
    return vec4<f32>(gammaOut_0(col_0), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S16 : f32 = pos_0.x;
    var _S17 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S17 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    var _S18 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S16, _S17), u_0.resolution_0, u_0.time_0) );
    return _S18;
}

