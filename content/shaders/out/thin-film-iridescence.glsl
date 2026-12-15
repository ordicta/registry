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

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(vec2 p_1)
{
    vec2 i_0 = floor(p_1);
    vec2 f_0 = fract(p_1);
    vec2 u_1 = f_0 * f_0 * (3.0 - 2.0 * f_0);
    float _S2 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2(1.0, 0.0)), _S2), mix(hash21_0(i_0 + vec2(0.0, 1.0)), hash21_0(i_0 + vec2(1.0, 1.0)), _S2), u_1.y);
}

vec2 rot_0(vec2 p_2, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S3 = p_2.x;
    float _S4 = p_2.y;
    return vec2(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

float fbm_0(vec2 p_3)
{
    vec2 _S5 = p_3;
    int i_1 = 0;
    float a_1 = 0.5;
    float s_1 = 0.0;
    for(;;)
    {
        if(i_1 < 5)
        {
        }
        else
        {
            break;
        }
        float s_2 = s_1 + a_1 * vnoise_0(_S5);
        vec2 _S6 = rot_0(_S5, 0.5) * 2.0199999809265137 + 17.0;
        float a_2 = a_1 * 0.5;
        int _S7 = i_1 + 1;
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

float hash31_0(vec3 p_4)
{
    vec3 _S8 = fract(p_4 * 0.31830990314483643 + 0.10000000149011612) * 17.0;
    float _S9 = _S8.x;
    float _S10 = _S8.y;
    float _S11 = _S8.z;
    return fract(_S9 * _S10 * _S11 * (_S9 + _S10 + _S11));
}

float vnoise3_0(vec3 p_5)
{
    vec3 i_2 = floor(p_5);
    vec3 f_1 = fract(p_5);
    vec3 u_2 = f_1 * f_1 * (3.0 - 2.0 * f_1);
    float _S12 = u_2.x;
    float _S13 = u_2.y;
    return mix(mix(mix(hash31_0(i_2), hash31_0(i_2 + vec3(1.0, 0.0, 0.0)), _S12), mix(hash31_0(i_2 + vec3(0.0, 1.0, 0.0)), hash31_0(i_2 + vec3(1.0, 1.0, 0.0)), _S12), _S13), mix(mix(hash31_0(i_2 + vec3(0.0, 0.0, 1.0)), hash31_0(i_2 + vec3(1.0, 0.0, 1.0)), _S12), mix(hash31_0(i_2 + vec3(0.0, 1.0, 1.0)), hash31_0(i_2 + vec3(1.0, 1.0, 1.0)), _S12), _S13), u_2.z);
}

float fbm3_0(vec3 p_6)
{
    vec3 _S14 = p_6;
    int i_3 = 0;
    float a_3 = 0.5;
    float s_3 = 0.0;
    for(;;)
    {
        if(i_3 < 5)
        {
        }
        else
        {
            break;
        }
        float s_4 = s_3 + a_3 * vnoise3_0(_S14);
        vec3 _S15 = _S14 * 2.0299999713897705 + 11.699999809265137;
        float a_4 = a_3 * 0.5;
        int _S16 = i_3 + 1;
        _S14 = _S15;
        i_3 = _S16;
        a_3 = a_4;
        s_3 = s_4;
    }
    return s_3;
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S17 = max(c_1, vec3(0.0));
    return _S17 / (1.0 + _S17);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_0 = vec3(0.0, 0.0, 3.0);
    vec3 rd_0 = normalize(vec3(uv_0, -1.7000000476837158));
    vec3 bg_0 = vec3(0.019999999552965164, 0.019999999552965164, 0.029999999329447746) + 0.019999999552965164 * fbm_0(uv_0 * 3.0);
    float b_0 = dot(ro_0, rd_0);
    float h_0 = b_0 * b_0 - dot(ro_0, ro_0) + 1.2999999523162842;
    if(h_0 < 0.0)
    {
        return vec4(bg_0, 1.0);
    }
    vec3 n_0 = normalize(ro_0 + rd_0 * (- b_0 - sqrt(h_0)));
    vec3 _S18 = - rd_0;
    float cosT_0 = saturate_1(dot(n_0, _S18));
    float _S19 = n_0.y;
    float fres_0 = 0.039999999105930328 + 0.95999997854232788 * pow(1.0 - cosT_0, 3.0);
    return vec4(gammaOut_0(tonemap_0((0.5 - 0.5 * cos(6.2831854820251465 * (2.6600000858306885 * (380.0 + 260.0 * fbm3_0(n_0 * 2.0 + vec3(0.0, time_1 * 0.11999999731779099, time_1 * 0.05000000074505806)) + 80.0 * sin(_S19 * 6.0 - time_1 * 0.40000000596046448)) * sqrt(max(1.0 - (1.0 - cosT_0 * cosT_0) / 1.7689001560211182, 0.0))) / vec3(650.0, 532.0, 450.0) + 3.1415927410125732)) * (0.34999999403953552 + 1.2000000476837158 * fres_0) + mix(vec3(0.05000000074505806, 0.05000000074505806, 0.079999998211860657), vec3(0.30000001192092896, 0.34999999403953552, 0.44999998807907104), vec3(_S19 * 0.5 + 0.5)) * fres_0 + pow(saturate_1(dot(reflect(- normalize(vec3(0.5, 0.69999998807907104, 0.60000002384185791)), n_0), _S18)), 120.0) * 0.80000001192092896)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S20 = gl_FragCoord.x;
    float _S21;
    if((u_0.flipY_0) > 0.5)
    {
        _S21 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S21 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S20, _S21), u_0.resolution_0, u_0.time_0);
    return;
}

