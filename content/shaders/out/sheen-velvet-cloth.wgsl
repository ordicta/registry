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

fn clothH_0( p_0 : vec2<f32>,  t_0 : f32) -> f32
{
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return 0.2199999988079071f * sin(_S1 * 2.2000000476837158f + t_0 * 0.69999998807907104f) * cos(_S2 * 1.7000000476837158f - t_0 * 0.5f) + 0.079999998211860657f * sin(_S1 * 5.0f - _S2 * 3.0f + t_0);
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S3 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S3 / (vec3<f32>(1.0f) + _S3);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 1.5f, 3.0f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, -1.0f), camRay_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), 1.6000000238418579f));
    const bg_0 : vec3<f32> = vec3<f32>(0.05000000074505806f, 0.039999999105930328f, 0.059999998658895493f);
    var i_0 : i32 = i32(0);
    var t_1 : f32 = 0.10000000149011612f;
    loop
    {
        if((i_0 < i32(80)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var p_1 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(t_1);
        var h_0 : f32 = p_1.y - clothH_0(p_1.xz, time_1);
        if((h_0 < 0.0020000000949949026f))
        {
            hit_0 = 1.0f;
            break;
        }
        var t_2 : f32 = t_1 + h_0 * 0.60000002384185791f;
        if((t_2 > 14.0f))
        {
            hit_0 = 0.0f;
            t_1 = t_2;
            break;
        }
        i_0 = i_0 + i32(1);
        t_1 = t_2;
    }
    if((hit_0 < 0.5f))
    {
        return vec4<f32>(bg_0, 1.0f);
    }
    var p_2 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(t_1);
    var _S4 : vec2<f32> = p_2.xz;
    const _S5 : vec2<f32> = vec2<f32>(0.0099999997764825821f, 0.0f);
    const _S6 : vec2<f32> = vec2<f32>(0.0f, 0.0099999997764825821f);
    var n_0 : vec3<f32> = normalize(vec3<f32>(clothH_0(_S4 - _S5, time_1) - clothH_0(_S4 + _S5, time_1), 0.019999999552965164f, clothH_0(_S4 - _S6, time_1) - clothH_0(_S4 + _S6, time_1)));
    var v_0 : vec3<f32> = - rd_0;
    var l_0 : vec3<f32> = normalize(vec3<f32>(0.30000001192092896f, 0.60000002384185791f, 0.69999998807907104f));
    var _S7 : f32 = max(dot(n_0, v_0), 0.0010000000474974513f);
    var nl_0 : f32 = saturate(dot(n_0, l_0));
    var nh_0 : f32 = saturate(dot(n_0, normalize(v_0 + l_0)));
    const sheenCol_0 : vec3<f32> = vec3<f32>(0.89999997615814209f, 0.55000001192092896f, 0.75f);
    return vec4<f32>(gammaOut_0(tonemap_0(mix(vec3<f32>(0.25f, 0.029999999329447746f, 0.079999998211860657f) * vec3<f32>((0.25f + 0.75f * nl_0)) * vec3<f32>((0.89999997615814209f + 0.10000000149011612f * sin(p_2.x * 160.0f) * sin(p_2.z * 160.0f))) + sheenCol_0 * vec3<f32>((4.0f * pow(max(1.0f - nh_0 * nh_0, 0.0078125f), 1.0f) / 6.2831854820251465f)) * vec3<f32>((1.0f / max(4.0f * (nl_0 + _S7 - nl_0 * _S7), 0.0010000000474974513f))) * vec3<f32>(nl_0) * vec3<f32>(3.0f) + sheenCol_0 * vec3<f32>(pow(1.0f - _S7, 3.0f)) * vec3<f32>(0.25f), bg_0, vec3<f32>((1.0f - exp(-0.019999999552965164f * t_1 * t_1)))) * vec3<f32>(1.3999999761581421f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S8 : f32 = pos_0.x;
    var _S9 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S9 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    var _S10 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S8, _S9), u_0.resolution_0, u_0.time_0) );
    return _S10;
}

