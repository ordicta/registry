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

fn bulbDE_0( pos_0 : vec3<f32>,  t_0 : f32,  orbit_0 : ptr<function, f32>) -> f32
{
    (*orbit_0) = 1.0e+09f;
    var z_0 : vec3<f32> = pos_0;
    var dr_0 : f32 = 1.0f;
    var r_1 : f32 = 0.0f;
    var i_0 : i32 = i32(0);
    loop
    {
        if((i_0 < i32(10)))
        {
        }
        else
        {
            break;
        }
        var r_2 : f32 = length(z_0);
        if((r_2 > 2.0f))
        {
            r_1 = r_2;
            break;
        }
        (*orbit_0) = min((*orbit_0), r_2);
        var theta_0 : f32 = acos(clamp(z_0.z / r_2, -1.0f, 1.0f)) * 8.0f;
        var phi_0 : f32 = atan2(z_0.y, z_0.x) * 8.0f + t_0 * 0.10000000149011612f;
        var _S1 : f32 = pow(r_2, 7.0f) * 8.0f * dr_0 + 1.0f;
        var _S2 : f32 = sin(theta_0);
        var _S3 : vec3<f32> = vec3<f32>(pow(r_2, 8.0f)) * vec3<f32>(_S2 * cos(phi_0), sin(phi_0) * _S2, cos(theta_0)) + pos_0;
        var _S4 : i32 = i_0 + i32(1);
        z_0 = _S3;
        dr_0 = _S1;
        r_1 = r_2;
        i_0 = _S4;
    }
    return 0.5f * log(r_1) * r_1 / dr_0;
}

fn palette_0( t_1 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_1 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_1 * vec3<f32>(t_1) + d_0));
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var a_1 : f32 = time_1 * 0.20000000298023224f;
    var ro_1 : vec3<f32> = vec3<f32>(sin(a_1) * 2.5999999046325684f, 1.1000000238418579f, cos(a_1) * 2.5999999046325684f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    var bg_0 : vec3<f32> = mix(vec3<f32>(0.05000000074505806f, 0.039999999105930328f, 0.079999998211860657f), vec3<f32>(0.0099999997764825821f, 0.0099999997764825821f, 0.019999999552965164f), vec3<f32>((length(uv_1) * 0.5f)));
    var orb_0 : f32;
    var i_1 : i32 = i32(0);
    var d_1 : f32 = 0.0f;
    var steps_0 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(120)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_0 : f32 = bulbDE_0(ro_1 + rd_0 * vec3<f32>(d_1), time_1, &(orb_0));
        if((h_0 < (0.00050000002374872565f * d_1)))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_2 : f32 = d_1 + h_0 * 0.89999997615814209f;
        var steps_1 : f32 = steps_0 + 1.0f;
        if((d_2 > 6.0f))
        {
            hit_0 = 0.0f;
            steps_0 = steps_1;
            d_1 = d_2;
            break;
        }
        i_1 = i_1 + i32(1);
        d_1 = d_2;
        steps_0 = steps_1;
    }
    if((hit_0 < 0.5f))
    {
        return vec4<f32>(bg_0 + vec3<f32>(0.10000000149011612f, 0.079999998211860657f, 0.15000000596046448f) * vec3<f32>(steps_0) / vec3<f32>(120.0f), 1.0f);
    }
    var p_0 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_1);
    const _S5 : vec3<f32> = vec3<f32>(0.000699999975040555f, 0.0f, 0.0f);
    var o2_0 : f32;
    var _S6 : f32 = bulbDE_0(p_0 + _S5, time_1, &(o2_0));
    var _S7 : f32 = bulbDE_0(p_0 - _S5, time_1, &(o2_0));
    var _S8 : f32 = _S6 - _S7;
    const _S9 : vec3<f32> = vec3<f32>(0.0f, 0.000699999975040555f, 0.0f);
    var _S10 : f32 = bulbDE_0(p_0 + _S9, time_1, &(o2_0));
    var _S11 : f32 = bulbDE_0(p_0 - _S9, time_1, &(o2_0));
    var _S12 : f32 = _S10 - _S11;
    const _S13 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.000699999975040555f);
    var _S14 : f32 = bulbDE_0(p_0 + _S13, time_1, &(o2_0));
    var _S15 : f32 = bulbDE_0(p_0 - _S13, time_1, &(o2_0));
    var n_0 : vec3<f32> = normalize(vec3<f32>(_S8, _S12, _S14 - _S15));
    i_1 = i32(1);
    var sca_0 : f32 = 1.0f;
    var ao_0 : f32 = 0.0f;
    loop
    {
        if((i_1 <= i32(5)))
        {
        }
        else
        {
            break;
        }
        var hr_0 : f32 = 0.019999999552965164f * f32(i_1);
        var dd_0 : f32 = bulbDE_0(p_0 + n_0 * vec3<f32>(hr_0), time_1, &(o2_0));
        var ao_1 : f32 = ao_0 + (hr_0 - dd_0) * sca_0;
        var sca_1 : f32 = sca_0 * 0.69999998807907104f;
        i_1 = i_1 + i32(1);
        sca_0 = sca_1;
        ao_0 = ao_1;
    }
    var ao_2 : f32 = saturate(1.0f - 2.5f * ao_0);
    var _S16 : f32 = bulbDE_0(p_0, time_1, &(orb_0));
    const _S17 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    var base_0 : vec3<f32> = palette_0(orb_0 * 0.89999997615814209f + 0.10000000149011612f, _S17, _S17, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.10000000149011612f, 0.20000000298023224f));
    var l_0 : vec3<f32> = normalize(vec3<f32>(0.60000002384185791f, 0.80000001192092896f, 0.40000000596046448f));
    var _S18 : vec3<f32> = vec3<f32>(ao_2);
    return vec4<f32>(gammaOut_0(base_0 * vec3<f32>((0.10000000149011612f + 0.89999997615814209f * saturate(dot(n_0, l_0)))) * _S18 + vec3<f32>((pow(saturate(dot(reflect(- l_0, n_0), - rd_0)), 32.0f) * 0.5f * ao_2)) + base_0 * vec3<f32>(0.20000000298023224f) * vec3<f32>(saturate(n_0.y)) * _S18), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_1 : vec4<f32>) -> pixelOutput_0
{
    var _S19 : f32 = pos_1.x;
    var _S20 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S20 = u_0.resolution_0.y - pos_1.y;
    }
    else
    {
        _S20 = pos_1.y;
    }
    var _S21 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S19, _S20), u_0.resolution_0, u_0.time_0) );
    return _S21;
}

