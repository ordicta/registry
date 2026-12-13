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

float smin_0(float a_0, float b_0, float k_0)
{
    float h_0 = saturate_1(0.5 + 0.5 * (b_0 - a_0) / k_0);
    return mix(b_0, a_0, h_0) - k_0 * h_0 * (1.0 - h_0);
}

float mapScene_0(vec3 p_0, float t_0)
{
    return min(p_0.y + 1.0, smin_0(smin_0(length(p_0 - vec3(sin(t_0) * 0.89999997615814209, 0.0, cos(t_0 * 0.69999998807907104) * 0.5)) - 0.55000001192092896, length(p_0 - vec3(cos(t_0 * 1.2999999523162842) * 0.80000001192092896, sin(t_0 * 0.89999997615814209) * 0.40000000596046448, 0.30000001192092896)) - 0.44999998807907104, 0.5), length(p_0 - vec3(0.0, cos(t_0 * 0.80000001192092896) * 0.5, sin(t_0 * 1.1000000238418579) * 0.69999998807907104)) - 0.5, 0.5));
}

vec3 calcNormal_0(vec3 p_1, float t_1)
{
    const vec3 _S1 = vec3(0.0010000000474974513, 0.0, 0.0);
    const vec3 _S2 = vec3(0.0, 0.0010000000474974513, 0.0);
    const vec3 _S3 = vec3(0.0, 0.0, 0.0010000000474974513);
    return normalize(vec3(mapScene_0(p_1 + _S1, t_1) - mapScene_0(p_1 - _S1, t_1), mapScene_0(p_1 + _S2, t_1) - mapScene_0(p_1 - _S2, t_1), mapScene_0(p_1 + _S3, t_1) - mapScene_0(p_1 - _S3, t_1)));
}

float softShadow_0(vec3 ro_0, vec3 rd_0, float t_2)
{
    float res_0 = 1.0;
    int i_0 = 0;
    float h_1 = 0.019999999552965164;
    for(;;)
    {
        if(i_0 < 32)
        {
        }
        else
        {
            break;
        }
        float d_0 = mapScene_0(ro_0 + rd_0 * h_1, t_2);
        float _S4 = min(res_0, 8.0 * d_0 / h_1);
        float h_2 = h_1 + clamp(d_0, 0.019999999552965164, 0.20000000298023224);
        bool _S5;
        if(_S4 < 0.0010000000474974513)
        {
            _S5 = true;
        }
        else
        {
            _S5 = h_2 > 6.0;
        }
        if(_S5)
        {
            res_0 = _S4;
            break;
        }
        int _S6 = i_0 + 1;
        res_0 = _S4;
        i_0 = _S6;
        h_1 = h_2;
    }
    return saturate_1(res_0);
}

vec3 palette_0(float t_3, vec3 a_1, vec3 b_1, vec3 c_0, vec3 d_1)
{
    return a_1 + b_1 * cos(6.2831854820251465 * (c_0 * t_3 + d_1));
}

vec3 rainbow_0(float t_4)
{
    const vec3 _S7 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_4, _S7, _S7, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_1, float time_1)
{
    float hit_0;
    vec2 uv_0 = (2.0 * fragCoord_0 - res_1) / res_1.y;
    const vec3 ro_1 = vec3(0.0, 0.40000000596046448, 3.2000000476837158);
    vec3 rd_1 = normalize(vec3(uv_0, -1.6000000238418579));
    int i_1 = 0;
    float t_5 = 0.0;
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
        float d_2 = mapScene_0(ro_1 + rd_1 * t_5, time_1);
        if(d_2 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float t_6 = t_5 + d_2;
        if(t_6 > 12.0)
        {
            hit_0 = 0.0;
            t_5 = t_6;
            break;
        }
        i_1 = i_1 + 1;
        t_5 = t_6;
    }
    const vec3 _S8 = vec3(0.059999998658895493, 0.070000000298023224, 0.11999999731779099);
    vec3 _S9 = mix(_S8, vec3(0.25, 0.20000000298023224, 0.34999999403953552), vec3(uv_0.y * 0.5 + 0.5));
    vec3 col_0;
    if(hit_0 > 0.5)
    {
        vec3 p_2 = ro_1 + rd_1 * t_5;
        vec3 n_0 = calcNormal_0(p_2, time_1);
        vec3 l_0 = normalize(vec3(0.60000002384185791, 0.89999997615814209, 0.40000000596046448));
        float dif_0 = saturate_1(dot(n_0, l_0)) * softShadow_0(p_2 + n_0 * 0.0099999997764825821, l_0, time_1);
        if((p_2.y) < -0.99000000953674316)
        {
            col_0 = vec3(0.25, 0.25, 0.30000001192092896);
        }
        else
        {
            col_0 = rainbow_0(0.60000002384185791 + 0.10000000149011612 * p_2.x + 0.05000000074505806 * time_1);
        }
        col_0 = mix(col_0 * (0.15000000596046448 + 0.85000002384185791 * dif_0) + pow(saturate_1(dot(reflect(rd_1, n_0), l_0)), 32.0) * 0.60000002384185791, _S8, vec3(1.0 - exp(-0.019999999552965164 * t_5 * t_5)));
    }
    else
    {
        col_0 = _S9;
    }
    return vec4(gammaOut_0(col_0), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S10 = gl_FragCoord.x;
    float _S11;
    if((u_0.flipY_0) > 0.5)
    {
        _S11 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S11 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S10, _S11), u_0.resolution_0, u_0.time_0);
    return;
}

