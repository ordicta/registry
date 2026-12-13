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
vec2 rot_0(vec2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float stripes_0(vec2 p_1, float a_1)
{
    float x_0 = rot_0(p_1, a_1).x * 40.0;
    float w_0 = (fwidth((x_0)));
    return smoothstep(- w_0, w_0, sin(x_0 * 3.1415927410125732));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    return vec4(mix(vec3(0.05000000074505806, 0.05000000074505806, 0.079999998211860657), vec3(0.89999997615814209, 0.85000002384185791, 0.75), vec3(stripes_0(uv_0, 0.0) * stripes_0(uv_0 + vec2(sin(time_1 * 0.30000001192092896) * 0.10000000149011612, 0.0), 0.05000000074505806 + 0.029999999329447746 * sin(time_1 * 0.20000000298023224)))), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S3 = gl_FragCoord.x;
    float _S4;
    if((u_0.flipY_0) > 0.5)
    {
        _S4 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S4 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S3, _S4), u_0.resolution_0, u_0.time_0);
    return;
}

