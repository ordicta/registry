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

fn sphHit2_0( ro_1 : vec3<f32>,  rd_0 : vec3<f32>,  c_1 : vec3<f32>,  r_1 : f32) -> f32
{
    var oc_0 : vec3<f32> = ro_1 - c_1;
    var b_0 : f32 = dot(oc_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if((h_0 < 0.0f))
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn fresnelSchlick_0( vh_0 : f32,  f0_0 : vec3<f32>) -> vec3<f32>
{
    return f0_0 + (vec3<f32>(1.0f) - f0_0) * vec3<f32>(pow(saturate(1.0f - vh_0), 5.0f));
}

fn ggxD_0( nh_0 : f32,  a_0 : f32) -> f32
{
    var a2_0 : f32 = a_0 * a_0;
    var d_0 : f32 = nh_0 * nh_0 * (a2_0 - 1.0f) + 1.0f;
    return a2_0 / max(3.1415927410125732f * d_0 * d_0, 9.99999997475242708e-07f);
}

fn smithG1_0( nx_0 : f32,  a_1 : f32) -> f32
{
    var a2_1 : f32 = a_1 * a_1;
    return 2.0f * nx_0 / max(nx_0 + sqrt(a2_1 + (1.0f - a2_1) * nx_0 * nx_0), 9.99999997475242708e-07f);
}

fn pbrLight_0( n_0 : vec3<f32>,  v_0 : vec3<f32>,  l_0 : vec3<f32>,  albedo_0 : vec3<f32>,  rough_0 : f32,  metal_0 : f32) -> vec3<f32>
{
    var h_1 : vec3<f32> = normalize(v_0 + l_0);
    var nl_0 : f32 = saturate(dot(n_0, l_0));
    var _S1 : f32 = max(dot(n_0, v_0), 0.0010000000474974513f);
    var _S2 : f32 = max(rough_0 * rough_0, 0.0020000000949949026f);
    var F_0 : vec3<f32> = fresnelSchlick_0(saturate(dot(v_0, h_1)), mix(vec3<f32>(0.039999999105930328f, 0.039999999105930328f, 0.039999999105930328f), albedo_0, vec3<f32>(metal_0)));
    return ((vec3<f32>(1.0f) - F_0) * vec3<f32>((1.0f - metal_0)) * albedo_0 / vec3<f32>(3.1415927410125732f) + F_0 * vec3<f32>(ggxD_0(saturate(dot(n_0, h_1)), _S2)) * vec3<f32>((smithG1_0(nl_0, _S2) * smithG1_0(_S1, _S2))) / vec3<f32>(max(4.0f * nl_0 * _S1, 9.9999997473787516e-05f))) * vec3<f32>(nl_0);
}

fn tonemap_0( c_2 : vec3<f32>) -> vec3<f32>
{
    var _S3 : vec3<f32> = max(c_2, vec3<f32>(0.0f));
    return _S3 / (vec3<f32>(1.0f) + _S3);
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S4 : bool;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_2 : vec3<f32> = vec3<f32>(0.0f, 1.2999999523162842f, 4.1999998092651367f);
    var rd_1 : vec3<f32> = lookDir_0(ro_2, vec3<f32>(0.0f, 0.30000001192092896f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    const _S5 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var best_0 : f32 = 1.0e+09f;
    var bid_0 : f32 = -1.0f;
    var bc_0 : vec3<f32> = _S5;
    var i_0 : i32 = i32(0);
    loop
    {
        if((i_0 < i32(3)))
        {
        }
        else
        {
            break;
        }
        var _S6 : f32 = f32(i_0);
        var c_4 : vec3<f32> = vec3<f32>(-1.5f + 1.5f * _S6, 0.62000000476837158f + 0.039999999105930328f * sin(time_1 + _S6), 0.0f);
        var t_0 : f32 = sphHit2_0(ro_2, rd_1, c_4, 0.62000000476837158f);
        if((t_0 > 0.0f))
        {
            _S4 = (t_0 < best_0);
        }
        else
        {
            _S4 = false;
        }
        if(_S4)
        {
            best_0 = t_0;
            bid_0 = _S6;
            bc_0 = c_4;
        }
        i_0 = i_0 + i32(1);
    }
    var _S7 : f32 = rd_1.y;
    var tp_0 : f32;
    if((_S7 < 0.0f))
    {
        tp_0 = -1.2999999523162842f / _S7;
    }
    else
    {
        tp_0 = 1.0e+09f;
    }
    var l_1 : vec3<f32> = normalize(vec3<f32>(0.40000000596046448f, 0.80000001192092896f, 0.60000002384185791f));
    var l2_0 : vec3<f32> = normalize(vec3<f32>(-0.69999998807907104f, 0.5f, -0.30000001192092896f));
    var _S8 : bool = (bid_0 < 0.0f);
    if(_S8)
    {
        _S4 = (tp_0 > 1.0e+08f);
    }
    else
    {
        _S4 = false;
    }
    var col_0 : vec3<f32>;
    if(_S4)
    {
        col_0 = vec3<f32>(0.029999999329447746f, 0.035000000149011612f, 0.05000000074505806f) + vec3<f32>((0.029999999329447746f * uv_1.y));
    }
    else
    {
        if(_S8)
        {
            _S4 = true;
        }
        else
        {
            _S4 = (tp_0 < best_0);
        }
        if(_S4)
        {
            var p_0 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(tp_0);
            col_0 = mix(vec3<f32>(0.10000000149011612f, 0.10000000149011612f, 0.11999999731779099f), vec3<f32>(0.15999999642372131f, 0.15999999642372131f, 0.18999999761581421f), vec3<f32>(modf1_0(floor(p_0.x * 1.5f) + floor(p_0.z * 1.5f), 2.0f))) * vec3<f32>((1.0f - 0.5f * saturate(length(p_0.xz) / 8.0f)));
        }
        else
        {
            var n_1 : vec3<f32> = (ro_2 + rd_1 * vec3<f32>(best_0) - bc_0) / vec3<f32>(0.62000000476837158f);
            var v_1 : vec3<f32> = - rd_1;
            if((bid_0 < 0.5f))
            {
                col_0 = vec3<f32>(0.60000002384185791f, 0.019999999552965164f, 0.029999999329447746f);
            }
            else
            {
                if((bid_0 < 1.5f))
                {
                    bc_0 = vec3<f32>(0.019999999552965164f, 0.079999998211860657f, 0.44999998807907104f);
                }
                else
                {
                    bc_0 = vec3<f32>(0.019999999552965164f, 0.30000001192092896f, 0.11999999731779099f);
                }
                col_0 = bc_0;
            }
            var h_2 : vec3<f32> = normalize(v_1 + l_1);
            var nl_1 : f32 = saturate(dot(n_1, l_1));
            var _S9 : f32 = dot(n_1, v_1);
            var _S10 : f32 = max(_S9, 0.0010000000474974513f);
            var Fc_0 : f32 = 0.039999999105930328f + 0.95999997854232788f * pow(1.0f - saturate(dot(v_1, h_2)), 5.0f);
            var _S11 : f32 = dot(n_1, l2_0);
            var rr_0 : vec3<f32> = reflect(rd_1, n_1);
            var _S12 : f32 = rr_0.y;
            col_0 = (pbrLight_0(n_1, v_1, l_1, col_0, 0.44999998807907104f, 0.0f) + pbrLight_0(n_1, v_1, l2_0, col_0, 0.44999998807907104f, 0.0f) * vec3<f32>(0.5f)) * vec3<f32>(3.5f) * vec3<f32>((1.0f - Fc_0)) + vec3<f32>((ggxD_0(saturate(dot(n_1, h_2)), 0.0015999999595806003f) * smithG1_0(nl_1, 0.039999999105930328f) * smithG1_0(_S10, 0.039999999105930328f) / max(4.0f * nl_1 * _S10, 9.9999997473787516e-05f) * nl_1 * Fc_0 * 3.5f + ggxD_0(saturate(dot(n_1, normalize(v_1 + l2_0))), 0.0015999999595806003f) / max(4.0f * max(_S11, 0.0010000000474974513f) * _S10, 9.9999997473787516e-05f) * saturate(_S11) * 0.5f)) + (mix(vec3<f32>(0.05000000074505806f, 0.05000000074505806f, 0.070000000298023224f), vec3<f32>(0.60000002384185791f, 0.64999997615814209f, 0.75f), vec3<f32>(saturate(_S12 * 0.5f + 0.5f))) + vec3<f32>((step(0.0f, sin(rr_0.x * 9.0f + _S12 * 3.0f)) * step(0.20000000298023224f, _S12) * 0.80000001192092896f))) * vec3<f32>((0.039999999105930328f + 0.95999997854232788f * pow(1.0f - saturate(_S9), 5.0f))) + col_0 * vec3<f32>(0.05000000074505806f);
        }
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
    var _S13 : f32 = pos_0.x;
    var _S14 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S14 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S14 = pos_0.y;
    }
    var _S15 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S13, _S14), u_0.resolution_0, u_0.time_0) );
    return _S15;
}

