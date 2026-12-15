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

vec2 rot_0(vec2 p_0, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

float sdTorus3_0(vec3 p_1, vec2 t_0)
{
    return length(vec2(length(p_1.xz) - t_0.x, p_1.y)) - t_0.y;
}

float waxSdf_0(vec3 p_2, float t_1)
{
    vec3 _S3 = p_2;
    _S3.xz = rot_0(p_2.xz, t_1 * 0.30000001192092896);
    _S3.xy = rot_0(_S3.xy, 0.60000002384185791 + 0.20000000298023224 * sin(t_1 * 0.40000000596046448));
    return min(sdTorus3_0(_S3, vec2(0.94999998807907104, 0.36000001430511475)), length(_S3) - 0.41999998688697815);
}

float thickness_0(vec3 p_3, vec3 l_0, float t_2)
{
    int i_0 = 0;
    float h_0 = 0.029999999329447746;
    float th_0 = 0.0;
    for(;;)
    {
        if(i_0 < 8)
        {
        }
        else
        {
            break;
        }
        float th_1 = th_0 + max(- waxSdf_0(p_3 + l_0 * h_0, t_2), 0.0);
        float h_1 = h_0 + (0.059999998658895493 + float(i_0) * 0.019999999552965164);
        i_0 = i_0 + 1;
        h_0 = h_1;
        th_0 = th_1;
    }
    return th_0;
}

vec3 tonemap_0(vec3 c_2)
{
    vec3 _S4 = max(c_2, vec3(0.0));
    return _S4 / (1.0 + _S4);
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_1 = vec3(0.0, 1.2000000476837158, 3.4000000953674316);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 0.0, 0.0), camRay_0(uv_1, 1.8999999761581421));
    vec3 bg_0 = mix(vec3(0.10000000149011612, 0.070000000298023224, 0.079999998211860657), vec3(0.029999999329447746, 0.029999999329447746, 0.05000000074505806), vec3(uv_1.y * 0.5 + 0.5));
    int i_1 = 0;
    float d_0 = 0.0;
    for(;;)
    {
        if(i_1 < 90)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float h_2 = waxSdf_0(ro_1 + rd_0 * d_0, time_1);
        if(h_2 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float d_1 = d_0 + h_2;
        if(d_1 > 10.0)
        {
            hit_0 = 0.0;
            d_0 = d_1;
            break;
        }
        i_1 = i_1 + 1;
        d_0 = d_1;
    }
    if(hit_0 < 0.5)
    {
        return vec4(bg_0, 1.0);
    }
    vec3 p_4 = ro_1 + rd_0 * d_0;
    const vec3 _S5 = vec3(0.0020000000949949026, 0.0, 0.0);
    const vec3 _S6 = vec3(0.0, 0.0020000000949949026, 0.0);
    const vec3 _S7 = vec3(0.0, 0.0, 0.0020000000949949026);
    vec3 n_0 = normalize(vec3(waxSdf_0(p_4 + _S5, time_1) - waxSdf_0(p_4 - _S5, time_1), waxSdf_0(p_4 + _S6, time_1) - waxSdf_0(p_4 - _S6, time_1), waxSdf_0(p_4 + _S7, time_1) - waxSdf_0(p_4 - _S7, time_1)));
    vec3 l_1 = normalize(vec3(0.80000001192092896 * cos(time_1 * 0.5), 0.34999999403953552, -0.89999997615814209));
    float _S8 = dot(n_0, l_1);
    float _S9 = - thickness_0(p_4 - n_0 * 0.0099999997764825821, l_1, time_1);
    vec3 _S10 = - rd_0;
    vec3 _S11 = - l_1;
    const vec3 wax_0 = vec3(0.94999998807907104, 0.75, 0.55000001192092896);
    return vec4(gammaOut_0(tonemap_0(wax_0 * saturate_1((_S8 + 0.5) / 2.25) * vec3(1.0, 0.94999998807907104, 0.89999997615814209) * 0.89999997615814209 + vec3(1.0, 0.41999998688697815, 0.2199999988079071) * (exp(_S9 * 2.2000000476837158) * pow(saturate_1(dot(_S10, _S11) * 0.5 + 0.5), 2.0) * 1.3999999761581421 + exp(_S9 * 1.2000000476837158) * saturate_1(- _S8 * 0.5 + 0.5) * 0.80000001192092896) + wax_0 * 0.079999998211860657 + pow(saturate_1(dot(reflect(_S11, n_0), _S10)), 60.0) * saturate_1(_S8 * 4.0) * 0.5)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S12 = gl_FragCoord.x;
    float _S13;
    if((u_0.flipY_0) > 0.5)
    {
        _S13 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S13 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S12, _S13), u_0.resolution_0, u_0.time_0);
    return;
}

