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

fn sdTorus3_0( p_2 : vec3<f32>,  t_0 : vec2<f32>) -> f32
{
    return length(vec2<f32>(length(p_2.xz) - t_0.x, p_2.y)) - t_0.y;
}

fn sceneId_0( p_3 : vec3<f32>,  t_1 : f32,  id_0 : ptr<function, f32>) -> f32
{
    var d_0 : f32 = p_3.y;
    (*id_0) = 0.0f;
    var s_1 : f32 = length(p_3 - vec3<f32>(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f)) - 0.69999998807907104f;
    var d_1 : f32;
    if((s_1 < d_0))
    {
        (*id_0) = 1.0f;
        d_1 = s_1;
    }
    else
    {
        d_1 = d_0;
    }
    var _S3 : vec3<f32> = p_3 - vec3<f32>(0.34999999403953552f, 0.55000001192092896f, -0.89999997615814209f);
    var b_1 : vec3<f32> = _S3;
    var _S4 : vec2<f32> = rot_0(_S3.xz, t_1 * 0.40000000596046448f);
    b_1.x = _S4.x;
    b_1.z = _S4.y;
    var bx_0 : f32 = sdBox3_0(b_1, vec3<f32>(0.5f, 0.55000001192092896f, 0.5f)) - 0.039999999105930328f;
    if((bx_0 < d_1))
    {
        (*id_0) = 2.0f;
        d_1 = bx_0;
    }
    var _S5 : vec3<f32> = p_3 - vec3<f32>(1.3500000238418579f, 0.31999999284744263f, 0.55000001192092896f);
    var o_0 : vec3<f32> = _S5;
    var _S6 : vec2<f32> = rot_0(_S5.xy, 0.89999997615814209f + 0.30000001192092896f * sin(t_1 * 0.5f));
    o_0.x = _S6.x;
    o_0.y = _S6.y;
    var tr_0 : f32 = sdTorus3_0(o_0, vec2<f32>(0.44999998807907104f, 0.18000000715255737f));
    if((tr_0 < d_1))
    {
        (*id_0) = 3.0f;
        d_1 = tr_0;
    }
    return d_1;
}

fn sceneSdf_0( p_4 : vec3<f32>,  t_2 : f32) -> f32
{
    var id_1 : f32;
    return sceneId_0(p_4, t_2, &(id_1));
}

fn sceneTrace_0( ro_1 : vec3<f32>,  rd_0 : vec3<f32>,  t_3 : f32) -> f32
{
    var i_0 : i32 = i32(0);
    var d_2 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(96)))
        {
        }
        else
        {
            break;
        }
        var h_0 : f32 = sceneSdf_0(ro_1 + rd_0 * vec3<f32>(d_2), t_3);
        if((h_0 < (0.00079999997979030013f * d_2 + 0.00039999998989515007f)))
        {
            return d_2;
        }
        var d_3 : f32 = d_2 + h_0;
        if((d_3 > 30.0f))
        {
            break;
        }
        i_0 = i_0 + i32(1);
        d_2 = d_3;
    }
    return -1.0f;
}

fn studioSky_0( rd_1 : vec3<f32>) -> vec3<f32>
{
    var _S7 : f32 = rd_1.y;
    var _S8 : vec3<f32> = mix(vec3<f32>(0.55000001192092896f, 0.62000000476837158f, 0.72000002861022949f), vec3<f32>(0.15999999642372131f, 0.25999999046325684f, 0.47999998927116394f), vec3<f32>(saturate(_S7 * 1.3999999761581421f)));
    var c_2 : vec3<f32>;
    if((_S7 < 0.0f))
    {
        c_2 = vec3<f32>(0.30000001192092896f, 0.28999999165534973f, 0.2800000011920929f);
    }
    else
    {
        c_2 = _S8;
    }
    return c_2;
}

fn sceneNormal_0( p_5 : vec3<f32>,  t_4 : f32) -> vec3<f32>
{
    const _S9 : vec3<f32> = vec3<f32>(0.001500000013038516f, 0.0f, 0.0f);
    const _S10 : vec3<f32> = vec3<f32>(0.0f, 0.001500000013038516f, 0.0f);
    const _S11 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.001500000013038516f);
    return normalize(vec3<f32>(sceneSdf_0(p_5 + _S9, t_4) - sceneSdf_0(p_5 - _S9, t_4), sceneSdf_0(p_5 + _S10, t_4) - sceneSdf_0(p_5 - _S10, t_4), sceneSdf_0(p_5 + _S11, t_4) - sceneSdf_0(p_5 - _S11, t_4)));
}

fn sceneShadow_0( p_6 : vec3<f32>,  l_0 : vec3<f32>,  t_5 : f32,  k_0 : f32) -> f32
{
    var res_0 : f32 = 1.0f;
    var i_1 : i32 = i32(0);
    var h_1 : f32 = 0.019999999552965164f;
    loop
    {
        if((i_1 < i32(40)))
        {
        }
        else
        {
            break;
        }
        var d_4 : f32 = sceneSdf_0(p_6 + l_0 * vec3<f32>(h_1), t_5);
        var _S12 : f32 = min(res_0, k_0 * d_4 / h_1);
        var h_2 : f32 = h_1 + clamp(d_4, 0.0099999997764825821f, 0.25f);
        var _S13 : bool;
        if((_S12 < 0.0020000000949949026f))
        {
            _S13 = true;
        }
        else
        {
            _S13 = (h_2 > 8.0f);
        }
        if(_S13)
        {
            res_0 = _S12;
            break;
        }
        var _S14 : i32 = i_1 + i32(1);
        res_0 = _S12;
        i_1 = _S14;
        h_1 = h_2;
    }
    return saturate(res_0);
}

fn areaShadowPCSS_0( p_7 : vec3<f32>,  l_1 : vec3<f32>,  t_6 : f32,  width_0 : ptr<function, f32>) -> f32
{
    var dd_0 : f32;
    var tx_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), l_1));
    var _S15 : vec3<f32> = cross(l_1, tx_0);
    var i_2 : i32 = i32(0);
    var blockerSum_0 : f32 = 0.0f;
    var blockers_0 : f32 = 0.0f;
    loop
    {
        if((i_2 < i32(12)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_2);
        var a_1 : f32 = fi_0 * 2.3999629020690918f;
        var _S16 : vec3<f32> = normalize(l_1 + (tx_0 * vec3<f32>(cos(a_1)) + _S15 * vec3<f32>(sin(a_1))) * vec3<f32>((sqrt((fi_0 + 0.5f) / 12.0f) * 0.25f)));
        var j_0 : i32 = i32(0);
        dd_0 = 0.019999999552965164f;
        loop
        {
            if((j_0 < i32(48)))
            {
            }
            else
            {
                break;
            }
            var h_3 : f32 = sceneSdf_0(p_7 + _S16 * vec3<f32>(dd_0), t_6);
            if((h_3 < 0.0010000000474974513f))
            {
                var blockers_1 : f32 = blockers_0 + 1.0f;
                blockerSum_0 = blockerSum_0 + dd_0;
                blockers_0 = blockers_1;
                break;
            }
            var dd_1 : f32 = dd_0 + h_3;
            if((dd_1 > 8.0f))
            {
                break;
            }
            j_0 = j_0 + i32(1);
            dd_0 = dd_1;
        }
        i_2 = i_2 + i32(1);
    }
    if((blockers_0 < 0.5f))
    {
        (*width_0) = 0.0f;
        return 1.0f;
    }
    (*width_0) = clamp(blockerSum_0 / blockers_0 * 0.11999999731779099f, 0.004999999888241291f, 0.5f);
    i_2 = i32(0);
    dd_0 = 0.0f;
    loop
    {
        if((i_2 < i32(24)))
        {
        }
        else
        {
            break;
        }
        var fi_1 : f32 = f32(i_2);
        var a_2 : f32 = fi_1 * 2.3999629020690918f + 1.0f;
        if(((sceneShadow_0(p_7, normalize(l_1 + (tx_0 * vec3<f32>(cos(a_2)) + _S15 * vec3<f32>(sin(a_2))) * vec3<f32>((sqrt((fi_1 + 0.5f) / 24.0f) * (*width_0) * 4.0f))), t_6, 1000.0f)) > 0.5f))
        {
            blockerSum_0 = 1.0f;
        }
        else
        {
            blockerSum_0 = 0.0f;
        }
        var sum_0 : f32 = dd_0 + blockerSum_0;
        i_2 = i_2 + i32(1);
        dd_0 = sum_0;
    }
    return dd_0 / 24.0f;
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn floorCheck_0( p_8 : vec3<f32>) -> vec3<f32>
{
    return mix(vec3<f32>(0.62000000476837158f, 0.60000002384185791f, 0.56000000238418579f), vec3<f32>(0.30000001192092896f, 0.30000001192092896f, 0.31999999284744263f), vec3<f32>(modf1_0(floor(p_8.x) + floor(p_8.z), 2.0f)));
}

fn sceneAlbedo_0( p_9 : vec3<f32>,  id_2 : f32) -> vec3<f32>
{
    if((id_2 < 0.5f))
    {
        return floorCheck_0(p_9);
    }
    if((id_2 < 1.5f))
    {
        return vec3<f32>(0.85000002384185791f, 0.25f, 0.18000000715255737f);
    }
    if((id_2 < 2.5f))
    {
        return vec3<f32>(0.89999997615814209f, 0.72000002861022949f, 0.25f);
    }
    return vec3<f32>(0.20000000298023224f, 0.55000001192092896f, 0.75f);
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_1 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    const ro_2 : vec3<f32> = vec3<f32>(0.0f, 3.0f, 5.0f);
    var rd_2 : vec3<f32> = lookDir_0(ro_2, vec3<f32>(0.0f, 0.20000000298023224f, 0.0f), camRay_0((vec2<f32>(2.0f) * fragCoord_0 - res_1) / vec2<f32>(res_1.y), 1.7999999523162842f));
    var d_5 : f32 = sceneTrace_0(ro_2, rd_2, time_1);
    var _S17 : vec3<f32> = studioSky_0(rd_2);
    var l_2 : vec3<f32> = normalize(vec3<f32>(0.60000002384185791f, 0.89999997615814209f, 0.30000001192092896f));
    var col_0 : vec3<f32>;
    if((d_5 > 0.0f))
    {
        var p_10 : vec3<f32> = ro_2 + rd_2 * vec3<f32>(d_5);
        var id_3 : f32;
        var _S18 : f32 = sceneId_0(p_10, time_1, &(id_3));
        var n_0 : vec3<f32> = sceneNormal_0(p_10, time_1);
        var w_0 : f32;
        col_0 = sceneAlbedo_0(p_10, id_3) * vec3<f32>((0.15000000596046448f + 0.85000002384185791f * saturate(dot(n_0, l_2)) * areaShadowPCSS_0(p_10 + n_0 * vec3<f32>(0.0099999997764825821f), l_2, time_1, &(w_0))));
    }
    else
    {
        col_0 = _S17;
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
    var _S19 : f32 = pos_0.x;
    var _S20 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S20 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    var _S21 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S19, _S20), u_0.resolution_0, u_0.time_0) );
    return _S21;
}

