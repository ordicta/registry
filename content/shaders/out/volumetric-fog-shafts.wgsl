struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn camRay_0( uv_0 : vec2<f32>,  fov_0 : f32) -> vec3<f32>
{
    return normalize(vec3<f32>(uv_0, fov_0));
}

fn lookDir_0( ro_0 : vec3<f32>,  ta_0 : vec3<f32>,  c_0 : vec3<f32>) -> vec3<f32>
{
    var f_0 : vec3<f32> = normalize(ta_0 - ro_0);
    var r_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * vec3<f32>(c_0.x) + cross(f_0, r_0) * vec3<f32>(c_0.y) + f_0 * vec3<f32>(c_0.z));
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn sdBox3_0( p_0 : vec3<f32>,  b_0 : vec3<f32>) -> f32
{
    var q_0 : vec3<f32> = abs(p_0) - b_0;
    return length(max(q_0, vec3<f32>(0.0f))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f);
}

fn hallSdf_0( p_1 : vec3<f32>,  t_0 : f32,  id_0 : ptr<function, f32>) -> f32
{
    var d_0 : f32 = p_1.y;
    (*id_0) = 0.0f;
    var q_1 : vec3<f32> = p_1;
    q_1[i32(0)] = modf1_0(p_1.x + 1.5f, 3.0f) - 1.5f;
    var pil_0 : f32 = sdBox3_0(q_1 - vec3<f32>(0.0f, 1.5f, -1.5f), vec3<f32>(0.25f, 1.5f, 0.25f));
    var d_1 : f32;
    if((pil_0 < d_0))
    {
        (*id_0) = 1.0f;
        d_1 = pil_0;
    }
    else
    {
        d_1 = d_0;
    }
    var wall_0 : f32 = p_1.z + 3.0f;
    if((wall_0 < d_1))
    {
        (*id_0) = 2.0f;
        d_1 = wall_0;
    }
    else
    {
    }
    var sp_0 : f32 = length(p_1 - vec3<f32>(0.80000001192092896f, 0.44999998807907104f, 1.2000000476837158f)) - 0.44999998807907104f;
    if((sp_0 < d_1))
    {
        (*id_0) = 3.0f;
        d_1 = sp_0;
    }
    else
    {
    }
    return d_1;
}

fn windowLight_0( p_2 : vec3<f32>,  l_0 : vec3<f32>) -> f32
{
    var w_0 : vec3<f32> = p_2 + l_0 * vec3<f32>(((-3.0f - p_2.z) / min(l_0.z, -0.0099999997764825821f)));
    var _S1 : f32 = w_0.y;
    return step(modf1_0(w_0.x + 0.75f, 1.5f), 0.80000001192092896f) * step(0.80000001192092896f, _S1) * step(_S1, 2.5999999046325684f);
}

fn hash21_0( p_3 : vec2<f32>) -> f32
{
    var _S2 : f32 = p_3.x;
    var q_2 : vec3<f32> = fract(vec3<f32>(_S2, p_3.y, _S2) * vec3<f32>(0.1031000018119812f));
    var q_3 : vec3<f32> = q_2 + vec3<f32>(dot(q_2, q_2.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_3.x + q_3.y) * q_3.z);
}

fn hash31_0( p_4 : vec3<f32>) -> f32
{
    var _S3 : vec3<f32> = fract(p_4 * vec3<f32>(0.31830990314483643f) + vec3<f32>(0.10000000149011612f)) * vec3<f32>(17.0f);
    var _S4 : f32 = _S3.x;
    var _S5 : f32 = _S3.y;
    var _S6 : f32 = _S3.z;
    return fract(_S4 * _S5 * _S6 * (_S4 + _S5 + _S6));
}

fn vnoise3_0( p_5 : vec3<f32>) -> f32
{
    var i_0 : vec3<f32> = floor(p_5);
    var f_1 : vec3<f32> = fract(p_5);
    var u_1 : vec3<f32> = f_1 * f_1 * (vec3<f32>(3.0f) - vec3<f32>(2.0f) * f_1);
    var _S7 : f32 = u_1.x;
    var _S8 : f32 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 0.0f)), _S7), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 0.0f)), _S7), _S8), mix(mix(hash31_0(i_0 + vec3<f32>(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 1.0f)), _S7), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 1.0f)), _S7), _S8), u_1.z);
}

fn fbm3_0( p_6 : vec3<f32>) -> f32
{
    var _S9 : vec3<f32> = p_6;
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
        var s_1 : f32 = s_0 + a_0 * vnoise3_0(_S9);
        var _S10 : vec3<f32> = _S9 * vec3<f32>(2.0299999713897705f) + vec3<f32>(11.699999809265137f);
        var a_1 : f32 = a_0 * 0.5f;
        var _S11 : i32 = i_1 + i32(1);
        _S9 = _S10;
        i_1 = _S11;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S12 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S12 / (vec3<f32>(1.0f) + _S12);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var ro_1 : vec3<f32> = vec3<f32>(sin(time_1 * 0.15000000596046448f) * 0.60000002384185791f, 1.2000000476837158f, 5.5f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 1.1000000238418579f, 0.0f), camRay_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), 1.6000000238418579f));
    var id_1 : f32 = -1.0f;
    var i_2 : i32 = i32(0);
    var d_2 : f32 = 0.0f;
    loop
    {
        if((i_2 < i32(90)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_0 : f32 = hallSdf_0(ro_1 + rd_0 * vec3<f32>(d_2), time_1, &(id_1));
        if((h_0 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_3 : f32 = d_2 + h_0;
        if((d_3 > 20.0f))
        {
            hit_0 = 0.0f;
            d_2 = d_3;
            break;
        }
        i_2 = i_2 + i32(1);
        d_2 = d_3;
    }
    var l_1 : vec3<f32> = normalize(vec3<f32>(-0.34999999403953552f, 0.25f, -1.0f));
    const _S13 : vec3<f32> = vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.029999999329447746f);
    var trans_0 : f32;
    var col_0 : vec3<f32>;
    if((hit_0 > 0.5f))
    {
        var p_7 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_2);
        const _S14 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
        var dummy_0 : f32;
        var _S15 : f32 = hallSdf_0(p_7 + _S14, time_1, &(dummy_0));
        var _S16 : f32 = hallSdf_0(p_7 - _S14, time_1, &(dummy_0));
        var _S17 : f32 = _S15 - _S16;
        const _S18 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
        var _S19 : f32 = hallSdf_0(p_7 + _S18, time_1, &(dummy_0));
        var _S20 : f32 = hallSdf_0(p_7 - _S18, time_1, &(dummy_0));
        var _S21 : f32 = _S19 - _S20;
        const _S22 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
        var _S23 : f32 = hallSdf_0(p_7 + _S22, time_1, &(dummy_0));
        var _S24 : f32 = hallSdf_0(p_7 - _S22, time_1, &(dummy_0));
        var n_0 : vec3<f32> = normalize(vec3<f32>(_S17, _S21, _S23 - _S24));
        if((id_1 < 0.5f))
        {
            col_0 = mix(vec3<f32>(0.30000001192092896f, 0.2800000011920929f, 0.25999999046325684f), vec3<f32>(0.40000000596046448f, 0.37999999523162842f, 0.34999999403953552f), vec3<f32>(modf1_0(floor(p_7.x) + floor(p_7.z), 2.0f)));
        }
        else
        {
            if((id_1 < 1.5f))
            {
                col_0 = vec3<f32>(0.55000001192092896f, 0.5f, 0.44999998807907104f);
            }
            else
            {
                if((id_1 < 2.5f))
                {
                    col_0 = vec3<f32>(0.34999999403953552f, 0.33000001311302185f, 0.31999999284744263f);
                }
                else
                {
                    col_0 = vec3<f32>(0.60000002384185791f, 0.30000001192092896f, 0.20000000298023224f);
                }
            }
        }
        var _S25 : f32 = windowLight_0(p_7 + n_0 * vec3<f32>(0.0099999997764825821f), l_1) * saturate(dot(n_0, l_1) * 0.5f + 0.5f);
        var _S26 : bool;
        if((id_1 > 1.5f))
        {
            _S26 = (id_1 < 2.5f);
        }
        else
        {
            _S26 = false;
        }
        if(_S26)
        {
            if(((modf1_0(p_7.x + 0.75f, 1.5f)) < 0.80000001192092896f))
            {
                _S26 = ((p_7.y) > 0.80000001192092896f);
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                _S26 = ((p_7.y) < 2.5999999046325684f);
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                hit_0 = 6.0f;
            }
            else
            {
                hit_0 = 0.10000000149011612f;
            }
            trans_0 = hit_0;
        }
        else
        {
            trans_0 = _S25;
        }
        col_0 = col_0 * vec3<f32>((0.079999998211860657f + 0.89999997615814209f * trans_0));
    }
    else
    {
        col_0 = _S13;
        d_2 = 20.0f;
    }
    const _S27 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var _S28 : f32 = d_2 / 40.0f;
    var _S29 : f32 = hash21_0(fragCoord_0);
    i_2 = i32(0);
    trans_0 = 1.0f;
    var fog_0 : vec3<f32> = _S27;
    loop
    {
        if((i_2 < i32(40)))
        {
        }
        else
        {
            break;
        }
        var p_8 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(((f32(i_2) + _S29) * _S28));
        var a_2 : f32 = 1.0f - exp(- (0.34999999403953552f * exp(- max(p_8.y, 0.0f) * 0.5f) * (0.80000001192092896f + 0.40000000596046448f * fbm3_0(p_8 * vec3<f32>(0.80000001192092896f) + vec3<f32>((time_1 * 0.05000000074505806f))))) * _S28);
        var fog_1 : vec3<f32> = fog_0 + vec3<f32>((trans_0 * a_2)) * (vec3<f32>(1.0f, 0.85000002384185791f, 0.60000002384185791f) * vec3<f32>(windowLight_0(p_8, l_1)) * vec3<f32>(1.3999999761581421f) + vec3<f32>(0.079999998211860657f, 0.10000000149011612f, 0.14000000059604645f));
        var trans_1 : f32 = trans_0 * (1.0f - a_2);
        i_2 = i_2 + i32(1);
        trans_0 = trans_1;
        fog_0 = fog_1;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0 * vec3<f32>(trans_0) + fog_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S30 : f32 = pos_0.x;
    var _S31 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S31 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S31 = pos_0.y;
    }
    var _S32 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S30, _S31), u_0.resolution_0, u_0.time_0) );
    return _S32;
}

