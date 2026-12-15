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

fn sdTorus3_0( p_1 : vec3<f32>,  t_0 : vec2<f32>) -> f32
{
    return length(vec2<f32>(length(p_1.xz) - t_0.x, p_1.y)) - t_0.y;
}

fn waxSdf_0( p_2 : vec3<f32>,  t_1 : f32) -> f32
{
    var _S3 : vec3<f32> = p_2;
    var _S4 : vec2<f32> = rot_0(p_2.xz, t_1 * 0.30000001192092896f);
    _S3.x = _S4.x;
    _S3.z = _S4.y;
    var _S5 : vec2<f32> = rot_0(_S3.xy, 0.60000002384185791f + 0.20000000298023224f * sin(t_1 * 0.40000000596046448f));
    _S3.x = _S5.x;
    _S3.y = _S5.y;
    return min(sdTorus3_0(_S3, vec2<f32>(0.94999998807907104f, 0.36000001430511475f)), length(_S3) - 0.41999998688697815f);
}

fn thickness_0( p_3 : vec3<f32>,  l_0 : vec3<f32>,  t_2 : f32) -> f32
{
    var i_0 : i32 = i32(0);
    var h_0 : f32 = 0.029999999329447746f;
    var th_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(8)))
        {
        }
        else
        {
            break;
        }
        var th_1 : f32 = th_0 + max(- waxSdf_0(p_3 + l_0 * vec3<f32>(h_0), t_2), 0.0f);
        var h_1 : f32 = h_0 + (0.059999998658895493f + f32(i_0) * 0.019999999552965164f);
        i_0 = i_0 + i32(1);
        h_0 = h_1;
        th_0 = th_1;
    }
    return th_0;
}

fn tonemap_0( c_2 : vec3<f32>) -> vec3<f32>
{
    var _S6 : vec3<f32> = max(c_2, vec3<f32>(0.0f));
    return _S6 / (vec3<f32>(1.0f) + _S6);
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 1.2000000476837158f, 3.4000000953674316f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.8999999761581421f));
    var bg_0 : vec3<f32> = mix(vec3<f32>(0.10000000149011612f, 0.070000000298023224f, 0.079999998211860657f), vec3<f32>(0.029999999329447746f, 0.029999999329447746f, 0.05000000074505806f), vec3<f32>((uv_1.y * 0.5f + 0.5f)));
    var i_1 : i32 = i32(0);
    var d_0 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(90)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_2 : f32 = waxSdf_0(ro_1 + rd_0 * vec3<f32>(d_0), time_1);
        if((h_2 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_1 : f32 = d_0 + h_2;
        if((d_1 > 10.0f))
        {
            hit_0 = 0.0f;
            d_0 = d_1;
            break;
        }
        i_1 = i_1 + i32(1);
        d_0 = d_1;
    }
    if((hit_0 < 0.5f))
    {
        return vec4<f32>(bg_0, 1.0f);
    }
    var p_4 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_0);
    const _S7 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
    const _S8 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
    const _S9 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
    var n_0 : vec3<f32> = normalize(vec3<f32>(waxSdf_0(p_4 + _S7, time_1) - waxSdf_0(p_4 - _S7, time_1), waxSdf_0(p_4 + _S8, time_1) - waxSdf_0(p_4 - _S8, time_1), waxSdf_0(p_4 + _S9, time_1) - waxSdf_0(p_4 - _S9, time_1)));
    var l_1 : vec3<f32> = normalize(vec3<f32>(0.80000001192092896f * cos(time_1 * 0.5f), 0.34999999403953552f, -0.89999997615814209f));
    var _S10 : f32 = dot(n_0, l_1);
    var _S11 : f32 = - thickness_0(p_4 - n_0 * vec3<f32>(0.0099999997764825821f), l_1, time_1);
    var _S12 : vec3<f32> = - rd_0;
    var _S13 : vec3<f32> = - l_1;
    const wax_0 : vec3<f32> = vec3<f32>(0.94999998807907104f, 0.75f, 0.55000001192092896f);
    return vec4<f32>(gammaOut_0(tonemap_0(wax_0 * vec3<f32>(saturate((_S10 + 0.5f) / 2.25f)) * vec3<f32>(1.0f, 0.94999998807907104f, 0.89999997615814209f) * vec3<f32>(0.89999997615814209f) + vec3<f32>(1.0f, 0.41999998688697815f, 0.2199999988079071f) * vec3<f32>((exp(_S11 * 2.2000000476837158f) * pow(saturate(dot(_S12, _S13) * 0.5f + 0.5f), 2.0f) * 1.3999999761581421f + exp(_S11 * 1.2000000476837158f) * saturate(- _S10 * 0.5f + 0.5f) * 0.80000001192092896f)) + wax_0 * vec3<f32>(0.079999998211860657f) + vec3<f32>((pow(saturate(dot(reflect(_S13, n_0), _S12)), 60.0f) * saturate(_S10 * 4.0f) * 0.5f)))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S14 : f32 = pos_0.x;
    var _S15 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S15 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S15 = pos_0.y;
    }
    var _S16 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S14, _S15), u_0.resolution_0, u_0.time_0) );
    return _S16;
}

