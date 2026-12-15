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

vec2 modf2_0(vec2 x_1, vec2 y_0)
{
    return x_1 - y_0 * floor(x_1 / y_0);
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_0 = modf2_0(fragCoord_0 / res_0.y * 6.2831854820251465, vec2(6.2831854820251465, 6.2831854820251465)) - 250.0;
    vec2 i_0 = p_0;
    int n_0 = 0;
    float c_0 = 1.0;
    for(;;)
    {
        if(n_0 < 5)
        {
        }
        else
        {
            break;
        }
        int _S1 = n_0 + 1;
        float tt_0 = (time_1 * 0.5 + 23.0) * (1.0 - 3.5 / float(_S1));
        float _S2 = i_0.x;
        float _S3 = i_0.y;
        vec2 i_1 = p_0 + vec2(cos(tt_0 - _S2) + sin(tt_0 + _S3), sin(tt_0 - _S3) + cos(tt_0 + _S2));
        float c_1 = c_0 + 1.0 / length(vec2(p_0.x / (sin(i_1.x + tt_0) / 0.004999999888241291), p_0.y / (cos(i_1.y + tt_0) / 0.004999999888241291)));
        i_0 = i_1;
        n_0 = _S1;
        c_0 = c_1;
    }
    float v_0 = pow(abs(1.1699999570846558 - pow(c_0 / 5.0, 1.3999999761581421)), 8.0);
    return vec4(saturate_0(vec3(0.0, 0.34999999403953552, 0.5) + vec3(v_0, v_0, v_0) * vec3(0.80000001192092896, 1.0, 1.0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S4 = gl_FragCoord.x;
    float _S5;
    if((u_0.flipY_0) > 0.5)
    {
        _S5 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S5 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S4, _S5), u_0.resolution_0, u_0.time_0);
    return;
}

