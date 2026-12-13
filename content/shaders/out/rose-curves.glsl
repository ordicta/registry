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

vec3 palette_0(float t_0, vec3 a_1, vec3 b_0, vec3 c_1, vec3 d_0)
{
    return a_1 + b_0 * cos(6.2831854820251465 * (c_1 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S3 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S3, _S3, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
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
    vec2 _S5 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 _S6 = vec3(0.0, 0.0, 0.019999999552965164);
    int i_0 = 0;
    vec3 col_0 = _S6;
    for(;;)
    {
        if(i_0 < 3)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        vec2 q_0 = rot_0(_S5, time_1 * (0.20000000298023224 + fi_0 * 0.15000000596046448));
        vec3 col_1 = col_0 + rainbow_0(fi_0 * 0.30000001192092896 + time_1 * 0.05000000074505806) * 0.0060000000521540642 / (abs(length(q_0) - 0.80000001192092896 * abs(cos((3.0 + fi_0 * 2.0) * (atan((q_0.y),(q_0.x))) * 0.5))) + 0.004999999888241291);
        i_0 = i_0 + 1;
        col_0 = col_1;
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S7 = gl_FragCoord.x;
    float _S8;
    if((u_0.flipY_0) > 0.5)
    {
        _S8 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S8 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S7, _S8), u_0.resolution_0, u_0.time_0);
    return;
}

