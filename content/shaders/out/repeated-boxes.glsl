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

vec2 rot_0(vec2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float sdBox_0(vec3 p_1, vec3 b_0)
{
    vec3 q_0 = abs(p_1) - b_0;
    return length(max(q_0, vec3(0.0))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0) - 0.05000000074505806;
}

float mapB_0(vec3 p_2, float time_1)
{
    const vec3 c_1 = vec3(2.0, 2.0, 2.0);
    vec3 id_0 = floor(p_2 / c_1 + 0.5);
    vec3 _S3 = p_2 - c_1 * id_0;
    vec3 q_1 = _S3;
    q_1.xy = rot_0(_S3.xy, time_1 * 0.5 + id_0.z);
    q_1.yz = rot_0(q_1.yz, time_1 * 0.30000001192092896 + id_0.x);
    return sdBox_0(q_1, vec3(0.34999999403953552, 0.34999999403953552, 0.34999999403953552));
}

vec3 palette_0(float t_0, vec3 a_1, vec3 b_1, vec3 c_2, vec3 d_0)
{
    return a_1 + b_1 * cos(6.2831854820251465 * (c_2 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S4 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S4, _S4, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_2)
{
    vec3 _S5 = vec3(1.0, 1.0, time_2);
    vec3 _S6 = normalize(vec3((2.0 * fragCoord_0 - res_0) / res_0.y, 1.2000000476837158));
    int i_0 = 0;
    float t_2 = 0.0;
    float steps_0 = 0.0;
    for(;;)
    {
        if(i_0 < 80)
        {
        }
        else
        {
            break;
        }
        float d_1 = mapB_0(_S5 + _S6 * t_2, time_2);
        bool _S7;
        if(d_1 < 0.0010000000474974513)
        {
            _S7 = true;
        }
        else
        {
            _S7 = t_2 > 30.0;
        }
        if(_S7)
        {
            break;
        }
        float t_3 = t_2 + d_1;
        float steps_1 = steps_0 + 1.0;
        i_0 = i_0 + 1;
        t_2 = t_3;
        steps_0 = steps_1;
    }
    float ao_0 = 1.0 - steps_0 / 80.0;
    return vec4(gammaOut_0(mix(rainbow_0(t_2 * 0.029999999329447746 + 0.60000002384185791) * ao_0 * ao_0, vec3(0.0, 0.0, 0.0), vec3(1.0 - exp(-0.059999998658895493 * t_2)))), 1.0);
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

