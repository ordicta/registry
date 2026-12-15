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

float sphHit_0(vec3 ro_0, vec3 rd_0, vec3 c_0, float r_0)
{
    vec3 oc_0 = ro_0 - c_0;
    float b_0 = dot(oc_0, rd_0);
    float h_0 = b_0 * b_0 - dot(oc_0, oc_0) + r_0 * r_0;
    if(h_0 < 0.0)
    {
        return -1.0;
    }
    return - b_0 - sqrt(h_0);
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

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S3 = max(c_1, vec3(0.0));
    return _S3 / (1.0 + _S3);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec3 bc_0;
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_1 = vec3(0.0, 0.0, 6.0);
    vec3 rd_1 = normalize(vec3(uv_0, -3.4000000953674316));
    const vec3 _S4 = vec3(0.0, 0.0, 0.0);
    float best_0 = 1.0e+09;
    float bi_0 = -1.0;
    vec3 bc_1 = _S4;
    float br_0 = 0.0;
    float bj_0 = 0.0;
    int j_0 = 0;
    for(;;)
    {
        if(j_0 < 2)
        {
        }
        else
        {
            break;
        }
        float best_1 = best_0;
        float bi_1 = bi_0;
        bc_0 = bc_1;
        float br_1 = br_0;
        float bj_1 = bj_0;
        int i_0 = 0;
        for(;;)
        {
            if(i_0 < 5)
            {
            }
            else
            {
                break;
            }
            float _S5 = float(i_0);
            float _S6 = float(j_0);
            vec3 c_3 = vec3(-2.4000000953674316 + 1.2000000476837158 * _S5, -0.64999997615814209 + 1.2999999523162842 * _S6 + 0.05000000074505806 * sin(time_1 * 0.80000001192092896 + _S5), 0.0);
            float t_0 = sphHit_0(ro_1, rd_1, c_3, 0.51999998092651367);
            bool _S7;
            if(t_0 > 0.0)
            {
                _S7 = t_0 < best_1;
            }
            else
            {
                _S7 = false;
            }
            if(_S7)
            {
                best_1 = t_0;
                bi_1 = _S5;
                bc_0 = c_3;
                br_1 = 0.51999998092651367;
                bj_1 = _S6;
            }
            i_0 = i_0 + 1;
        }
        int _S8 = j_0 + 1;
        best_0 = best_1;
        bi_0 = bi_1;
        bc_1 = bc_0;
        br_0 = br_1;
        bj_0 = bj_1;
        j_0 = _S8;
    }
    vec3 sun_0 = normalize(vec3(sin(time_1 * 0.30000001192092896) * 0.60000002384185791, 0.69999998807907104, 0.80000001192092896));
    if(bi_0 < 0.0)
    {
        bc_0 = vec3(0.05000000074505806, 0.054999999701976776, 0.070000000298023224) + vec3(0.019999999552965164, 0.019999999552965164, 0.029999999329447746) * uv_0.y;
    }
    else
    {
        vec3 n_1 = (ro_1 + rd_1 * best_0 - bc_1) / br_0;
        vec3 v_1 = - rd_1;
        float rough_1 = 0.94999998807907104 - 0.20999999344348907 * bi_0;
        if(bj_0 > 0.5)
        {
            bc_0 = vec3(1.0, 0.75999999046325684, 0.34000000357627869);
        }
        else
        {
            bc_0 = vec3(0.80000001192092896, 0.11999999731779099, 0.10000000149011612);
        }
        vec3 rr_0 = reflect(rd_1, n_1);
        bc_0 = pbrLight_0(n_1, v_1, sun_0, bc_0, rough_1, bj_0) * 4.0 + (mix(vec3(0.11999999731779099, 0.11999999731779099, 0.14000000059604645), vec3(0.44999998807907104, 0.55000001192092896, 0.75), vec3(saturate_1(rr_0.y * 0.5 + 0.5))) + vec3(6.0, 5.5, 4.5) * pow(saturate_1(dot(rr_0, sun_0)), 200.0)) * fresnelSchlick_0(saturate_1(dot(n_1, v_1)), mix(vec3(0.039999999105930328, 0.039999999105930328, 0.039999999105930328), bc_0, vec3(bj_0))) * (1.0 - 0.60000002384185791 * rough_1) / (1.0 + 3.0 * (rough_1 * rough_1)) + bc_0 * (1.0 - bj_0) * 0.059999998658895493;
    }
    return vec4(gammaOut_0(tonemap_0(bc_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S9 = gl_FragCoord.x;
    float _S10;
    if((u_0.flipY_0) > 0.5)
    {
        _S10 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S10 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S9, _S10), u_0.resolution_0, u_0.time_0);
    return;
}

