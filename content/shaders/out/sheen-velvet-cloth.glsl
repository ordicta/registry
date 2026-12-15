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

float clothH_0(vec2 p_0, float t_0)
{
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return 0.2199999988079071 * sin(_S1 * 2.2000000476837158 + t_0 * 0.69999998807907104) * cos(_S2 * 1.7000000476837158 - t_0 * 0.5) + 0.079999998211860657 * sin(_S1 * 5.0 - _S2 * 3.0 + t_0);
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
    float hit_0;
    const vec3 ro_1 = vec3(0.0, 1.5, 3.0);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 0.0, -1.0), camRay_0((2.0 * fragCoord_0 - res_0) / res_0.y, 1.6000000238418579));
    const vec3 bg_0 = vec3(0.05000000074505806, 0.039999999105930328, 0.059999998658895493);
    int i_0 = 0;
    float t_1 = 0.10000000149011612;
    for(;;)
    {
        if(i_0 < 80)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        vec3 p_1 = ro_1 + rd_0 * t_1;
        float h_0 = p_1.y - clothH_0(p_1.xz, time_1);
        if(h_0 < 0.0020000000949949026)
        {
            hit_0 = 1.0;
            break;
        }
        float t_2 = t_1 + h_0 * 0.60000002384185791;
        if(t_2 > 14.0)
        {
            hit_0 = 0.0;
            t_1 = t_2;
            break;
        }
        i_0 = i_0 + 1;
        t_1 = t_2;
    }
    if(hit_0 < 0.5)
    {
        return vec4(bg_0, 1.0);
    }
    vec3 p_2 = ro_1 + rd_0 * t_1;
    vec2 _S4 = p_2.xz;
    const vec2 _S5 = vec2(0.0099999997764825821, 0.0);
    const vec2 _S6 = vec2(0.0, 0.0099999997764825821);
    vec3 n_0 = normalize(vec3(clothH_0(_S4 - _S5, time_1) - clothH_0(_S4 + _S5, time_1), 0.019999999552965164, clothH_0(_S4 - _S6, time_1) - clothH_0(_S4 + _S6, time_1)));
    vec3 v_0 = - rd_0;
    vec3 l_0 = normalize(vec3(0.30000001192092896, 0.60000002384185791, 0.69999998807907104));
    float _S7 = max(dot(n_0, v_0), 0.0010000000474974513);
    float nl_0 = saturate_1(dot(n_0, l_0));
    float nh_0 = saturate_1(dot(n_0, normalize(v_0 + l_0)));
    const vec3 sheenCol_0 = vec3(0.89999997615814209, 0.55000001192092896, 0.75);
    return vec4(gammaOut_0(tonemap_0(mix(vec3(0.25, 0.029999999329447746, 0.079999998211860657) * (0.25 + 0.75 * nl_0) * (0.89999997615814209 + 0.10000000149011612 * sin(p_2.x * 160.0) * sin(p_2.z * 160.0)) + sheenCol_0 * (4.0 * pow(max(1.0 - nh_0 * nh_0, 0.0078125), 1.0) / 6.2831854820251465) * (1.0 / max(4.0 * (nl_0 + _S7 - nl_0 * _S7), 0.0010000000474974513)) * nl_0 * 3.0 + sheenCol_0 * pow(1.0 - _S7, 3.0) * 0.25, bg_0, vec3(1.0 - exp(-0.019999999552965164 * t_1 * t_1))) * 1.3999999761581421)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S8 = gl_FragCoord.x;
    float _S9;
    if((u_0.flipY_0) > 0.5)
    {
        _S9 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S9 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S8, _S9), u_0.resolution_0, u_0.time_0);
    return;
}

