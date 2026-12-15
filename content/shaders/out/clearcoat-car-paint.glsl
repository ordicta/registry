#version 450
layout(row_major) uniform;
layout(row_major) buffer;
struct Uniforms_0
{
    vec2 resolution_0;
    float time_0;
    float flipY_0;
};

layout(binding = 0)
layout(std140) uniform block_Uniforms_0
{
    vec2 resolution_0;
    float time_0;
    float flipY_0;
}u_0;
vec3 saturate_0(vec3 x_0)
{
    return clamp(x_0, vec3(0.0), vec3(1.0));
}

float saturate_1(float x_1)
{
    return clamp(x_1, 0.0, 1.0);
}

vec3 camRay_0(vec2 uv_0, float fov_0)
{
    return normalize(vec3(uv_0, fov_0));
}

vec3 lookDir_0(vec3 ro_0, vec3 ta_0, vec3 c_0)
{
    vec3 f_0 = normalize(ta_0 - ro_0);
    vec3 r_0 = normalize(cross(vec3(0.0, 1.0, 0.0), f_0));
    return normalize(r_0 * c_0.x + cross(f_0, r_0) * c_0.y + f_0 * c_0.z);
}

float sphHit2_0(vec3 ro_1, vec3 rd_0, vec3 c_1, float r_1)
{
    vec3 oc_0 = ro_1 - c_1;
    float b_0 = dot(oc_0, rd_0);
    float h_0 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if(h_0 < 0.0)
    {
        return -1.0;
    }
    return - b_0 - sqrt(h_0);
}

float modf1_0(float x_2, float y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
}

vec3 fresnelSchlick_0(float vh_0, vec3 f0_0)
{
    return f0_0 + (1.0 - f0_0) * pow(saturate_1(1.0 - vh_0), 5.0);
}

float ggxD_0(float nh_0, float a_0)
{
    float a2_0 = a_0 * a_0;
    float d_0 = nh_0 * nh_0 * (a2_0 - 1.0) + 1.0;
    return a2_0 / max(3.1415927410125732 * d_0 * d_0, 9.99999997475242708e-07);
}

float smithG1_0(float nx_0, float a_1)
{
    float a2_1 = a_1 * a_1;
    return 2.0 * nx_0 / max(nx_0 + sqrt(a2_1 + (1.0 - a2_1) * nx_0 * nx_0), 9.99999997475242708e-07);
}

vec3 pbrLight_0(vec3 n_0, vec3 v_0, vec3 l_0, vec3 albedo_0, float rough_0, float metal_0)
{
    vec3 h_1 = normalize(v_0 + l_0);
    float nl_0 = saturate_1(dot(n_0, l_0));
    float _S1 = max(dot(n_0, v_0), 0.0010000000474974513);
    float _S2 = max(rough_0 * rough_0, 0.0020000000949949026);
    vec3 F_0 = fresnelSchlick_0(saturate_1(dot(v_0, h_1)), mix(vec3(0.039999999105930328, 0.039999999105930328, 0.039999999105930328), albedo_0, vec3(metal_0)));
    return ((1.0 - F_0) * (1.0 - metal_0) * albedo_0 / 3.1415927410125732 + F_0 * ggxD_0(saturate_1(dot(n_0, h_1)), _S2) * (smithG1_0(nl_0, _S2) * smithG1_0(_S1, _S2)) / max(4.0 * nl_0 * _S1, 9.9999997473787516e-05)) * nl_0;
}

vec3 tonemap_0(vec3 c_2)
{
    vec3 _S3 = max(c_2, vec3(0.0));
    return _S3 / (1.0 + _S3);
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    bool _S4;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_2 = vec3(0.0, 1.2999999523162842, 4.1999998092651367);
    vec3 rd_1 = lookDir_0(ro_2, vec3(0.0, 0.30000001192092896, 0.0), camRay_0(uv_1, 1.7999999523162842));
    const vec3 _S5 = vec3(0.0, 0.0, 0.0);
    float best_0 = 1.0e+09;
    float bid_0 = -1.0;
    vec3 bc_0 = _S5;
    int i_0 = 0;
    for(;;)
    {
        if(i_0 < 3)
        {
        }
        else
        {
            break;
        }
        float _S6 = float(i_0);
        vec3 c_4 = vec3(-1.5 + 1.5 * _S6, 0.62000000476837158 + 0.039999999105930328 * sin(time_1 + _S6), 0.0);
        float t_0 = sphHit2_0(ro_2, rd_1, c_4, 0.62000000476837158);
        if(t_0 > 0.0)
        {
            _S4 = t_0 < best_0;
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
        i_0 = i_0 + 1;
    }
    float _S7 = rd_1.y;
    float tp_0;
    if(_S7 < 0.0)
    {
        tp_0 = -1.2999999523162842 / _S7;
    }
    else
    {
        tp_0 = 1.0e+09;
    }
    vec3 l_1 = normalize(vec3(0.40000000596046448, 0.80000001192092896, 0.60000002384185791));
    vec3 l2_0 = normalize(vec3(-0.69999998807907104, 0.5, -0.30000001192092896));
    bool _S8 = bid_0 < 0.0;
    if(_S8)
    {
        _S4 = tp_0 > 1.0e+08;
    }
    else
    {
        _S4 = false;
    }
    vec3 col_0;
    if(_S4)
    {
        col_0 = vec3(0.029999999329447746, 0.035000000149011612, 0.05000000074505806) + 0.029999999329447746 * uv_1.y;
    }
    else
    {
        if(_S8)
        {
            _S4 = true;
        }
        else
        {
            _S4 = tp_0 < best_0;
        }
        if(_S4)
        {
            vec3 p_0 = ro_2 + rd_1 * tp_0;
            col_0 = mix(vec3(0.10000000149011612, 0.10000000149011612, 0.11999999731779099), vec3(0.15999999642372131, 0.15999999642372131, 0.18999999761581421), vec3(modf1_0(floor(p_0.x * 1.5) + floor(p_0.z * 1.5), 2.0))) * (1.0 - 0.5 * saturate_1(length(p_0.xz) / 8.0));
        }
        else
        {
            vec3 n_1 = (ro_2 + rd_1 * best_0 - bc_0) / 0.62000000476837158;
            vec3 v_1 = - rd_1;
            if(bid_0 < 0.5)
            {
                col_0 = vec3(0.60000002384185791, 0.019999999552965164, 0.029999999329447746);
            }
            else
            {
                if(bid_0 < 1.5)
                {
                    bc_0 = vec3(0.019999999552965164, 0.079999998211860657, 0.44999998807907104);
                }
                else
                {
                    bc_0 = vec3(0.019999999552965164, 0.30000001192092896, 0.11999999731779099);
                }
                col_0 = bc_0;
            }
            vec3 h_2 = normalize(v_1 + l_1);
            float nl_1 = saturate_1(dot(n_1, l_1));
            float _S9 = dot(n_1, v_1);
            float _S10 = max(_S9, 0.0010000000474974513);
            float Fc_0 = 0.039999999105930328 + 0.95999997854232788 * pow(1.0 - saturate_1(dot(v_1, h_2)), 5.0);
            float _S11 = dot(n_1, l2_0);
            vec3 rr_0 = reflect(rd_1, n_1);
            float _S12 = rr_0.y;
            col_0 = (pbrLight_0(n_1, v_1, l_1, col_0, 0.44999998807907104, 0.0) + pbrLight_0(n_1, v_1, l2_0, col_0, 0.44999998807907104, 0.0) * 0.5) * 3.5 * (1.0 - Fc_0) + (ggxD_0(saturate_1(dot(n_1, h_2)), 0.0015999999595806003) * smithG1_0(nl_1, 0.039999999105930328) * smithG1_0(_S10, 0.039999999105930328) / max(4.0 * nl_1 * _S10, 9.9999997473787516e-05) * nl_1 * Fc_0 * 3.5 + ggxD_0(saturate_1(dot(n_1, normalize(v_1 + l2_0))), 0.0015999999595806003) / max(4.0 * max(_S11, 0.0010000000474974513) * _S10, 9.9999997473787516e-05) * saturate_1(_S11) * 0.5) + (mix(vec3(0.05000000074505806, 0.05000000074505806, 0.070000000298023224), vec3(0.60000002384185791, 0.64999997615814209, 0.75), vec3(saturate_1(_S12 * 0.5 + 0.5))) + step(0.0, sin(rr_0.x * 9.0 + _S12 * 3.0)) * step(0.20000000298023224, _S12) * 0.80000001192092896) * (0.039999999105930328 + 0.95999997854232788 * pow(1.0 - saturate_1(_S9), 5.0)) + col_0 * 0.05000000074505806;
        }
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S13 = gl_FragCoord.x;
    float _S14;
    if((u_0.flipY_0) > 0.5)
    {
        _S14 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S14 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S13, _S14), u_0.resolution_0, u_0.time_0);
    return;
}

