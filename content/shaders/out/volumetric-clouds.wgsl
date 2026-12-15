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

fn hash31_0( p_1 : vec3<f32>) -> f32
{
    var _S2 : vec3<f32> = fract(p_1 * vec3<f32>(0.31830990314483643f) + vec3<f32>(0.10000000149011612f)) * vec3<f32>(17.0f);
    var _S3 : f32 = _S2.x;
    var _S4 : f32 = _S2.y;
    var _S5 : f32 = _S2.z;
    return fract(_S3 * _S4 * _S5 * (_S3 + _S4 + _S5));
}

fn vnoise3_0( p_2 : vec3<f32>) -> f32
{
    var i_0 : vec3<f32> = floor(p_2);
    var f_0 : vec3<f32> = fract(p_2);
    var u_1 : vec3<f32> = f_0 * f_0 * (vec3<f32>(3.0f) - vec3<f32>(2.0f) * f_0);
    var _S6 : f32 = u_1.x;
    var _S7 : f32 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 0.0f)), _S6), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 0.0f)), _S6), _S7), mix(mix(hash31_0(i_0 + vec3<f32>(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 1.0f)), _S6), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 1.0f)), _S6), _S7), u_1.z);
}

fn fbm3_0( p_3 : vec3<f32>) -> f32
{
    var _S8 : vec3<f32> = p_3;
    var i_1 : i32 = i32(0);
    var a_0 : f32 = 0.5f;
    var s_0 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_1 : f32 = s_0 + a_0 * vnoise3_0(_S8);
        var _S9 : vec3<f32> = _S8 * vec3<f32>(2.0299999713897705f) + vec3<f32>(11.699999809265137f);
        var a_1 : f32 = a_0 * 0.5f;
        var _S10 : i32 = i_1 + i32(1);
        _S8 = _S9;
        i_1 = _S10;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

fn cloudDensity_0( p_4 : vec3<f32>,  t_0 : f32) -> f32
{
    var h_0 : f32 = (p_4.y - 2.0f) / 1.6000000238418579f;
    var _S11 : bool;
    if((h_0 < 0.0f))
    {
        _S11 = true;
    }
    else
    {
        _S11 = (h_0 > 1.0f);
    }
    if(_S11)
    {
        return 0.0f;
    }
    var q_2 : vec3<f32> = p_4 * vec3<f32>(0.55000001192092896f) + vec3<f32>(t_0 * 0.079999998211860657f, 0.0f, t_0 * 0.029999999329447746f);
    return saturate((fbm3_0(q_2) * 0.69999998807907104f + fbm3_0(q_2 * vec3<f32>(2.7000000476837158f)) * 0.30000001192092896f - (0.43999999761581421f + 0.05000000074505806f * sin(t_0 * 0.10000000149011612f))) * 5.0f) * (smoothstep(0.0f, 0.20000000298023224f, h_0) * smoothstep(1.0f, 0.55000001192092896f, h_0));
}

fn cloudLight_0( p_5 : vec3<f32>,  l_0 : vec3<f32>,  t_1 : f32) -> f32
{
    var i_2 : i32 = i32(0);
    var hs_0 : f32 = 0.11999999731779099f;
    var sum_0 : f32 = 0.0f;
    loop
    {
        if((i_2 < i32(6)))
        {
        }
        else
        {
            break;
        }
        var sum_1 : f32 = sum_0 + cloudDensity_0(p_5 + l_0 * vec3<f32>(hs_0), t_1) * hs_0;
        var hs_1 : f32 = hs_0 * 1.7000000476837158f;
        i_2 = i_2 + i32(1);
        hs_0 = hs_1;
        sum_0 = sum_1;
    }
    return exp(- sum_0 * 3.0f);
}

fn tonemap_0( c_0 : vec3<f32>) -> vec3<f32>
{
    var _S12 : vec3<f32> = max(c_0, vec3<f32>(0.0f));
    return _S12 / (vec3<f32>(1.0f) + _S12);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, 0.5f, 0.0f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0.x, uv_0.y + 0.44999998807907104f, 1.2000000476837158f));
    var sun_0 : vec3<f32> = normalize(vec3<f32>(0.60000002384185791f, 0.34999999403953552f, 0.69999998807907104f));
    var _S13 : f32 = rd_0.y;
    var _S14 : f32 = saturate(dot(rd_0, sun_0));
    var sky_0 : vec3<f32> = mix(vec3<f32>(0.75f, 0.85000002384185791f, 0.94999998807907104f), vec3<f32>(0.20000000298023224f, 0.44999998807907104f, 0.85000002384185791f), vec3<f32>(saturate(_S13 * 1.2999999523162842f))) + vec3<f32>(1.0f, 0.89999997615814209f, 0.69999998807907104f) * vec3<f32>(pow(_S14, 64.0f)) * vec3<f32>(0.60000002384185791f);
    var col_0 : vec3<f32>;
    if((_S13 > 0.019999999552965164f))
    {
        var t0_0 : f32 = 1.5f / _S13;
        var ds_0 : f32 = (3.0999999046325684f / _S13 - t0_0) / 48.0f;
        const _S15 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
        var _S16 : f32 = hash21_0(fragCoord_0) * ds_0;
        var _S17 : f32 = 0.60000002384185791f + 0.80000001192092896f * pow(_S14, 8.0f);
        var i_3 : i32 = i32(0);
        var trans_0 : f32 = 1.0f;
        col_0 = _S15;
        loop
        {
            if((i_3 < i32(48)))
            {
            }
            else
            {
                break;
            }
            var p_6 : vec3<f32> = ro_0 + rd_0 * vec3<f32>((t0_0 + f32(i_3) * ds_0 + _S16));
            var d_0 : f32 = cloudDensity_0(p_6, time_1);
            if((d_0 > 0.0010000000474974513f))
            {
                var li_0 : f32 = cloudLight_0(p_6, sun_0, time_1);
                var a_2 : f32 = 1.0f - exp(- d_0 * ds_0 * 4.0f);
                var acc_0 : vec3<f32> = col_0 + vec3<f32>((trans_0 * a_2)) * (vec3<f32>(1.0f, 0.97000002861022949f, 0.89999997615814209f) * vec3<f32>(li_0) * vec3<f32>(_S17) * vec3<f32>(1.5f) + vec3<f32>(0.2199999988079071f, 0.27000001072883606f, 0.37999999523162842f) * vec3<f32>((0.34999999403953552f + 0.64999997615814209f * li_0)));
                var trans_1 : f32 = trans_0 * (1.0f - a_2);
                if((trans_1 < 0.0099999997764825821f))
                {
                    col_0 = acc_0;
                    trans_0 = trans_1;
                    break;
                }
                trans_0 = trans_1;
                col_0 = acc_0;
            }
            i_3 = i_3 + i32(1);
        }
        col_0 = mix(sky_0, col_0 + sky_0 * vec3<f32>(trans_0), vec3<f32>(exp(- t0_0 * 0.012000000104308128f)));
    }
    else
    {
        col_0 = sky_0;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S18 : f32 = pos_0.x;
    var _S19 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S19 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S19 = pos_0.y;
    }
    var _S20 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S18, _S19), u_0.resolution_0, u_0.time_0) );
    return _S20;
}

