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

vec2 fbm2v_0(vec2 p_4)
{
    return vec2(fbm_0(p_4), fbm_0(p_4 + vec2(5.1999998092651367, 1.2999999523162842)));
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_5 = (2.0 * fragCoord_0 - res_0) / res_0.y * 2.0;
    float t_0 = time_1 * 0.10000000149011612;
    vec2 q_2 = fbm2v_0(p_5 + t_0);
    vec2 r_0 = fbm2v_0(p_5 + 4.0 * q_2 + vec2(1.7000000476837158, 9.1999998092651367) + t_0 * 1.5);
    float f_1 = fbm_0(p_5 + 4.0 * r_0);
    return vec4(gammaOut_0(mix(mix(mix(vec3(0.10000000149011612, 0.10000000149011612, 0.25), vec3(0.20000000298023224, 0.5, 0.60000002384185791), vec3(saturate_1(f_1 * f_1 * 4.0))), vec3(0.85000002384185791, 0.44999998807907104, 0.20000000298023224), vec3(saturate_1(length(q_2) * 0.80000001192092896) * 0.69999998807907104)), vec3(0.89999997615814209, 0.85000002384185791, 0.75), vec3(saturate_1(r_0.x) * 0.34999999403953552)) * (0.34999999403953552 + 1.2999999523162842 * smoothstep(0.25, 0.75, f_1))), 1.0);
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

