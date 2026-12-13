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
vec2 hash22_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * vec3(0.1031000018119812, 0.10300000011920929, 0.097300000488758087));
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(vec2 p_1)
{
    float _S2 = p_1.x;
    vec3 q_2 = fract(vec3(_S2, p_1.y, _S2) * 0.1031000018119812);
    vec3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688);
    return fract((q_3.x + q_3.y) * q_3.z);
}

vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S3 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S3, _S3, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_2 = fragCoord_0 / res_0.y * 6.0;
    vec2 _S4 = floor(p_2);
    vec2 _S5 = fract(p_2);
    const vec2 _S6 = vec2(0.0, 0.0);
    float d1_0 = 8.0;
    float d2_0 = 8.0;
    vec2 id_0 = _S6;
    int j_0 = -1;
    for(;;)
    {
        if(j_0 <= 1)
        {
        }
        else
        {
            break;
        }
        float d1_1 = d1_0;
        float d2_1 = d2_0;
        vec2 id_1 = id_0;
        int i_0 = -1;
        for(;;)
        {
            if(i_0 <= 1)
            {
            }
            else
            {
                break;
            }
            vec2 g_0 = vec2(float(i_0), float(j_0));
            vec2 _S7 = _S4 + g_0;
            float d_1 = length(g_0 + (0.5 + 0.40000000596046448 * sin(time_1 * 0.80000001192092896 + 6.2831854820251465 * hash22_0(_S7))) - _S5);
            if(d_1 < d1_1)
            {
                float _S8 = d1_1;
                d1_1 = d_1;
                d2_1 = _S8;
                id_1 = _S7;
            }
            else
            {
                float d2_2;
                if(d_1 < d2_1)
                {
                    d2_2 = d_1;
                }
                else
                {
                    d2_2 = d2_1;
                }
                d2_1 = d2_2;
            }
            i_0 = i_0 + 1;
        }
        int _S9 = j_0 + 1;
        d1_0 = d1_1;
        d2_0 = d2_1;
        id_0 = id_1;
        j_0 = _S9;
    }
    return vec4(rainbow_0(hash21_0(id_0) * 0.69999998807907104 + 0.10000000149011612) * (0.55000001192092896 + 0.44999998807907104 * (1.0 - d1_0)) * smoothstep(0.019999999552965164, 0.079999998211860657, d2_0 - d1_0), 1.0);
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

