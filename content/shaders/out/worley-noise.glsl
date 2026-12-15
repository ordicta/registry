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

vec2 hash22_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * vec3(0.1031000018119812, 0.10300000011920929, 0.097300000488758087));
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

vec2 worley2_0(vec2 p_1, float t_0)
{
    vec2 _S2 = floor(p_1);
    vec2 _S3 = fract(p_1);
    float f1_0 = 8.0;
    float f2_0 = 8.0;
    int y_0 = -1;
    for(;;)
    {
        if(y_0 <= 1)
        {
        }
        else
        {
            break;
        }
        float f1_1 = f1_0;
        float f2_1 = f2_0;
        int x_1 = -1;
        for(;;)
        {
            if(x_1 <= 1)
            {
            }
            else
            {
                break;
            }
            vec2 g_0 = vec2(float(x_1), float(y_0));
            float d_0 = length(g_0 + (0.5 + 0.40000000596046448 * sin(t_0 * 0.60000002384185791 + 6.2831854820251465 * hash22_0(_S2 + g_0))) - _S3);
            if(d_0 < f1_1)
            {
                float _S4 = f1_1;
                f1_1 = d_0;
                f2_1 = _S4;
            }
            else
            {
                float f2_2;
                if(d_0 < f2_1)
                {
                    f2_2 = d_0;
                }
                else
                {
                    f2_2 = f2_1;
                }
                f2_1 = f2_2;
            }
            x_1 = x_1 + 1;
        }
        int _S5 = y_0 + 1;
        f1_0 = f1_1;
        f2_0 = f2_1;
        y_0 = _S5;
    }
    return vec2(f1_0, f2_0);
}

vec3 gammaOut_0(vec3 c_0)
{
    return pow(saturate_0(c_0), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 w_0 = worley2_0((2.0 * fragCoord_0 - res_0) / res_0.y * 4.0 + vec2(time_1 * 0.10000000149011612, 0.0), time_1);
    float _S6 = fragCoord_0.x;
    float _S7 = res_0.x * 0.5;
    vec3 col_0;
    if(_S6 < _S7)
    {
        col_0 = mix(vec3(0.94999998807907104, 0.85000002384185791, 0.60000002384185791), vec3(0.25, 0.11999999731779099, 0.30000001192092896), vec3(smoothstep(0.0, 0.89999997615814209, w_0.x)));
    }
    else
    {
        float e_0 = w_0.y - w_0.x;
        col_0 = mix(vec3(0.05000000074505806, 0.079999998211860657, 0.11999999731779099), vec3(0.30000001192092896, 0.80000001192092896, 0.85000002384185791), vec3(smoothstep(0.0, 0.5, e_0))) + vec3(1.0, 0.89999997615814209, 0.60000002384185791) * smoothstep(0.079999998211860657, 0.0, e_0) * 0.60000002384185791;
    }
    if((abs(_S6 - _S7)) < 1.5)
    {
        col_0 = vec3(1.0, 1.0, 1.0);
    }
    return vec4(gammaOut_0(col_0), 1.0);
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

