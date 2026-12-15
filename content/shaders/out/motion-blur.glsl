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

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

vec2 rot_0(vec2 p_1, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S2 = p_1.x;
    float _S3 = p_1.y;
    return vec2(c_0 * _S2 - s_0 * _S3, s_0 * _S2 + c_0 * _S3);
}

float sdBox3_0(vec3 p_2, vec3 b_0)
{
    vec3 q_2 = abs(p_2) - b_0;
    return length(max(q_2, vec3(0.0))) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0);
}

float modf1_0(float x_1, float y_0)
{
    return x_1 - y_0 * floor(x_1 / y_0);
}

vec3 palette_0(float t_0, vec3 a_1, vec3 b_1, vec3 c_1, vec3 d_0)
{
    return a_1 + b_1 * cos(6.2831854820251465 * (c_1 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S4 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S4, _S4, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec3 mbScene_0(vec2 p_3, float t_2)
{
    vec3 _S5 = mix(mix(vec3(0.079999998211860657, 0.10000000149011612, 0.15999999642372131), vec3(0.15999999642372131, 0.20000000298023224, 0.30000001192092896), vec3(p_3.y * 0.5 + 0.5)) + 0.029999999329447746 * hash21_0(floor(p_3 * 3.0)), vec3(0.89999997615814209, 0.85000002384185791, 0.30000001192092896), vec3(smoothstep(0.0099999997764825821, -0.0099999997764825821, sdBox3_0(vec3(rot_0(p_3, t_2 * 3.0), 0.0), vec3(1.1000000238418579, 0.079999998211860657, 1.0)))));
    int i_0 = 0;
    vec3 col_0 = _S5;
    for(;;)
    {
        if(i_0 < 5)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S6 = -0.69999998807907104 + 0.34999999403953552 * fi_0;
        vec2 c_2 = vec2(-2.2000000476837158 + modf1_0(t_2 * (1.2000000476837158 + 0.30000001192092896 * fi_0) + fi_0 * 1.1000000238418579, 4.4000000953674316), _S6);
        c_2[1] = -0.75 + 0.079999998211860657 * fi_0 + 0.0 * _S6;
        vec3 _S7 = mix(col_0, rainbow_0(fi_0 * 0.18000000715255737), vec3(smoothstep(0.0099999997764825821, -0.0099999997764825821, length(p_3 - c_2) - 0.12999999523162842)));
        i_0 = i_0 + 1;
        col_0 = _S7;
    }
    return mix(col_0, vec3(0.94999998807907104, 0.30000001192092896, 0.34999999403953552), vec3(smoothstep(0.0099999997764825821, -0.0099999997764825821, length(p_3 - vec2(1.6000000238418579 * cos(t_2 * 1.7000000476837158), 0.55000001192092896 + 0.20000000298023224 * sin(t_2 * 3.4000000953674316))) - 0.17000000178813934)));
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 _S8 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 _S9 = vec3(0.0, 0.0, 0.0);
    int i_1 = 0;
    vec3 sum_0 = _S9;
    for(;;)
    {
        if(i_1 < 16)
        {
        }
        else
        {
            break;
        }
        vec3 sum_1 = sum_0 + mbScene_0(_S8, time_1 - 0.079999998211860657 + 0.15999999642372131 * float(i_1) / 15.0);
        i_1 = i_1 + 1;
        sum_0 = sum_1;
    }
    return vec4(gammaOut_0(sum_0 / 16.0), 1.0);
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

