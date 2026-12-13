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
float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S2 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S2, _S2, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_1 = fragCoord_0 / res_0.y * 8.0 + vec2(time_1 * 0.20000000298023224, 0.0);
    vec2 ip_0 = floor(p_1);
    vec2 fp_0 = fract(p_1) - 0.5;
    float _S3 = hash21_0(ip_0);
    if(_S3 > 0.5)
    {
        fp_0[0] = - fp_0.x;
    }
    vec2 c_1;
    if((fp_0.x) > (- fp_0.y))
    {
        c_1 = vec2(0.5, 0.5);
    }
    else
    {
        c_1 = vec2(-0.5, -0.5);
    }
    vec2 q_2 = fp_0 - c_1;
    return vec4(mix(vec3(0.05000000074505806, 0.059999998658895493, 0.10000000149011612), rainbow_0(_S3 * 0.30000001192092896 + 0.55000001192092896) * (0.60000002384185791 + 0.40000000596046448 * step(0.5, fract((atan((q_2.y),(q_2.x))) * 2.0 / 3.1415927410125732 * 2.0 - time_1 * 1.5))), vec3(smoothstep(0.11999999731779099, 0.079999998211860657, abs(length(q_2) - 0.5)))), 1.0);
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

