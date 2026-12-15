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

vec3 vgScene_0(vec2 p_4, float t_0)
{
    float _S8 = p_4.y;
    vec3 _S9 = mix(mix(vec3(0.94999998807907104, 0.69999998807907104, 0.44999998807907104), vec3(0.30000001192092896, 0.44999998807907104, 0.75), vec3(saturate_1(_S8 * 0.80000001192092896 + 0.40000000596046448))), vec3(1.0, 0.94999998807907104, 0.80000001192092896), vec3(smoothstep(0.0099999997764825821, -0.0099999997764825821, length(p_4 - vec2(0.60000002384185791, 0.34999999403953552)) - 0.18000000715255737)));
    float _S10 = p_4.x;
    float h2_0 = -0.20000000298023224 + 0.10000000149011612 * sin(_S10 * 2.5999999046325684 + 2.0) + 0.039999999105930328 * fbm_0(vec2(_S10 * 6.0, 3.0));
    vec3 col_0;
    if(_S8 < (0.15000000596046448 + 0.11999999731779099 * sin(_S10 * 1.7000000476837158) + 0.05000000074505806 * fbm_0(vec2(_S10 * 4.0, 1.0))))
    {
        col_0 = vec3(0.44999998807907104, 0.37999999523162842, 0.44999998807907104);
    }
    else
    {
        col_0 = _S9;
    }
    if(_S8 < h2_0)
    {
        col_0 = mix(vec3(0.20000000298023224, 0.30000001192092896, 0.15000000596046448), vec3(0.34999999403953552, 0.41999998688697815, 0.20000000298023224), vec3(fbm_0(p_4 * 5.0)));
    }
    else
    {
    }
    vec2 bc_0 = p_4 - vec2(-0.69999998807907104 + 0.10000000149011612 * sin(t_0 * 0.30000001192092896), 0.55000001192092896);
    float _S11 = bc_0.x;
    bool _S12;
    if((abs(bc_0.y - 0.059999998658895493 * abs(sin(_S11 * 12.0 + t_0 * 4.0))) - 0.0080000003799796104) < 0.0)
    {
        _S12 = (abs(_S11)) < 0.11999999731779099;
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_0 = vec3(0.10000000149011612, 0.10000000149011612, 0.11999999731779099);
    }
    else
    {
    }
    return col_0;
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 v_0 = fragCoord_0 / res_0 - 0.5;
    float vig_0 = 1.0 - dot(v_0, v_0) * 1.2999999523162842;
    vec3 col_1 = vgScene_0((2.0 * fragCoord_0 - res_0) / res_0.y, time_1) * (smoothstep(0.0, 1.0, vig_0) * 0.85000002384185791 + 0.15000000596046448 * vig_0);
    float frame_0 = floor(time_1 * 24.0);
    return vec4(saturate_0(col_1 + (hash21_0(fragCoord_0 + vec2(frame_0 * 17.0, frame_0 * 31.0)) - 0.5) * 0.15999999642372131 * (1.0 - abs(dot(col_1, vec3(0.30000001192092896, 0.5899999737739563, 0.10999999940395355)) * 2.0 - 1.0) * 0.69999998807907104)), 1.0);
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

