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

fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_1 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

fn sdBox3_0( p_1 : vec3<f32>,  b_0 : vec3<f32>) -> f32
{
    var q_0 : vec3<f32> = abs(p_1) - b_0;
    return length(max(q_0, vec3<f32>(0.0f))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f);
}

fn sdRoundBox_0( p_2 : vec3<f32>,  b_1 : vec3<f32>,  r_1 : f32) -> f32
{
    var q_1 : vec3<f32> = abs(p_2) - b_1;
    return length(max(q_1, vec3<f32>(0.0f))) + min(max(q_1.x, max(q_1.y, q_1.z)), 0.0f) - r_1;
}

fn smin_0( a_1 : f32,  b_2 : f32,  k_0 : f32) -> f32
{
    var h_0 : f32 = saturate(0.5f + 0.5f * (b_2 - a_1) / k_0);
    return mix(b_2, a_1, h_0) - k_0 * h_0 * (1.0f - h_0);
}

fn csgScene_0( p_3 : vec3<f32>,  t_0 : f32,  id_0 : ptr<function, f32>) -> f32
{
    var d_0 : f32 = p_3.y + 1.0f;
    (*id_0) = 0.0f;
    var _S3 : vec3<f32> = p_3 - vec3<f32>(-1.3999999761581421f, 0.0f, 0.0f);
    var a_2 : vec3<f32> = _S3;
    var _S4 : vec2<f32> = rot_0(_S3.xz, t_0 * 0.5f);
    a_2.x = _S4.x;
    a_2.z = _S4.y;
    var _S5 : f32 = max(length(a_2) - 0.80000001192092896f, - sdBox3_0(a_2, vec3<f32>(0.55000001192092896f, 0.55000001192092896f, 0.55000001192092896f)));
    var d_1 : f32;
    if((_S5 < d_0))
    {
        (*id_0) = 1.0f;
        d_1 = _S5;
    }
    else
    {
        d_1 = d_0;
    }
    var _S6 : vec3<f32> = p_3 - vec3<f32>(0.10000000149011612f, -0.10000000149011612f, 0.0f);
    var b_3 : vec3<f32> = _S6;
    var _S7 : vec2<f32> = rot_0(_S6.xz, - t_0 * 0.40000000596046448f);
    b_3.x = _S7.x;
    b_3.z = _S7.y;
    var uni_0 : f32 = smin_0(sdRoundBox_0(b_3, vec3<f32>(0.44999998807907104f, 0.44999998807907104f, 0.44999998807907104f), 0.079999998211860657f), length(b_3 - vec3<f32>(0.44999998807907104f, 0.44999998807907104f, 0.0f)) - 0.44999998807907104f, 0.30000001192092896f);
    if((uni_0 < d_1))
    {
        (*id_0) = 2.0f;
        d_1 = uni_0;
    }
    else
    {
    }
    var _S8 : vec3<f32> = p_3 - vec3<f32>(1.5f, 0.0f, 0.0f);
    var c_2 : vec3<f32> = _S8;
    var _S9 : vec2<f32> = rot_0(_S8.xy, t_0 * 0.30000001192092896f);
    c_2.x = _S9.x;
    c_2.y = _S9.y;
    var _S10 : f32 = max(length(c_2) - 0.80000001192092896f, sdBox3_0(c_2, vec3<f32>(0.60000002384185791f, 0.60000002384185791f, 0.60000002384185791f)));
    if((_S10 < d_1))
    {
        (*id_0) = 3.0f;
        d_1 = _S10;
    }
    else
    {
    }
    return d_1;
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var ro_1 : vec3<f32> = vec3<f32>(sin(time_1 * 0.20000000298023224f), 1.6000000238418579f, 5.0f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, -0.10000000149011612f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    var bg_0 : vec3<f32> = mix(vec3<f32>(0.15999999642372131f, 0.17000000178813934f, 0.2199999988079071f), vec3<f32>(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), vec3<f32>((uv_1.y * 0.5f + 0.5f)));
    var id_1 : f32;
    var i_0 : i32 = i32(0);
    var d_2 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(100)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_1 : f32 = csgScene_0(ro_1 + rd_0 * vec3<f32>(d_2), time_1, &(id_1));
        if((h_1 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_3 : f32 = d_2 + h_1;
        if((d_3 > 16.0f))
        {
            hit_0 = 0.0f;
            d_2 = d_3;
            break;
        }
        i_0 = i_0 + i32(1);
        d_2 = d_3;
    }
    if((hit_0 < 0.5f))
    {
        return vec4<f32>(bg_0, 1.0f);
    }
    var _S11 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_2);
    var _S12 : f32 = csgScene_0(_S11, time_1, &(id_1));
    const _S13 : vec3<f32> = vec3<f32>(0.001500000013038516f, 0.0f, 0.0f);
    var dummy_0 : f32;
    var _S14 : f32 = csgScene_0(_S11 + _S13, time_1, &(dummy_0));
    var _S15 : f32 = csgScene_0(_S11 - _S13, time_1, &(dummy_0));
    var _S16 : f32 = _S14 - _S15;
    const _S17 : vec3<f32> = vec3<f32>(0.0f, 0.001500000013038516f, 0.0f);
    var _S18 : f32 = csgScene_0(_S11 + _S17, time_1, &(dummy_0));
    var _S19 : f32 = csgScene_0(_S11 - _S17, time_1, &(dummy_0));
    var _S20 : f32 = _S18 - _S19;
    const _S21 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.001500000013038516f);
    var _S22 : f32 = csgScene_0(_S11 + _S21, time_1, &(dummy_0));
    var _S23 : f32 = csgScene_0(_S11 - _S21, time_1, &(dummy_0));
    var n_0 : vec3<f32> = normalize(vec3<f32>(_S16, _S20, _S22 - _S23));
    var l_0 : vec3<f32> = normalize(vec3<f32>(0.5f, 0.80000001192092896f, 0.60000002384185791f));
    var alb_0 : vec3<f32>;
    if((id_1 < 0.5f))
    {
        alb_0 = mix(vec3<f32>(0.30000001192092896f, 0.30000001192092896f, 0.33000001311302185f), vec3<f32>(0.40000000596046448f, 0.40000000596046448f, 0.43000000715255737f), vec3<f32>(modf1_0(floor(_S11.x * 2.0f) + floor(_S11.z * 2.0f), 2.0f)));
    }
    else
    {
        if((id_1 < 1.5f))
        {
            alb_0 = vec3<f32>(0.89999997615814209f, 0.34999999403953552f, 0.25f);
        }
        else
        {
            if((id_1 < 2.5f))
            {
                alb_0 = vec3<f32>(0.30000001192092896f, 0.75f, 0.44999998807907104f);
            }
            else
            {
                alb_0 = vec3<f32>(0.34999999403953552f, 0.5f, 0.89999997615814209f);
            }
        }
    }
    var diff_0 : f32 = saturate(dot(n_0, l_0));
    var sh_0 : f32 = 1.0f;
    i_0 = i32(0);
    var hh_0 : f32 = 0.029999999329447746f;
    loop
    {
        if((i_0 < i32(32)))
        {
        }
        else
        {
            break;
        }
        var dd_0 : f32 = csgScene_0(_S11 + n_0 * vec3<f32>(0.0099999997764825821f) + l_0 * vec3<f32>(hh_0), time_1, &(dummy_0));
        var _S24 : f32 = min(sh_0, 10.0f * dd_0 / hh_0);
        var hh_1 : f32 = hh_0 + clamp(dd_0, 0.019999999552965164f, 0.30000001192092896f);
        var _S25 : bool;
        if((_S24 < 0.0099999997764825821f))
        {
            _S25 = true;
        }
        else
        {
            _S25 = (hh_1 > 6.0f);
        }
        if(_S25)
        {
            sh_0 = _S24;
            break;
        }
        var _S26 : i32 = i_0 + i32(1);
        sh_0 = _S24;
        i_0 = _S26;
        hh_0 = hh_1;
    }
    var spec_0 : f32 = pow(saturate(dot(reflect(- l_0, n_0), - rd_0)), 48.0f);
    var _S27 : f32 = csgScene_0(_S11 + n_0 * vec3<f32>(0.15000000596046448f), time_1, &(dummy_0));
    var _S28 : f32 = saturate(sh_0);
    return vec4<f32>(gammaOut_0(mix(alb_0 * vec3<f32>((0.15000000596046448f + 0.85000002384185791f * diff_0 * _S28)) * vec3<f32>((saturate(_S27 / 0.15000000596046448f) * 0.5f + 0.5f)) + vec3<f32>((spec_0 * _S28 * 0.40000000596046448f)), bg_0, vec3<f32>((1.0f - exp(-0.0099999997764825821f * d_2 * d_2))))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S29 : f32 = pos_0.x;
    var _S30 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S30 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S30 = pos_0.y;
    }
    var _S31 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S29, _S30), u_0.resolution_0, u_0.time_0) );
    return _S31;
}

