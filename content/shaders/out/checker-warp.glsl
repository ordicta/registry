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
vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec2 d_0 = uv_0 - 0.60000002384185791 * vec2(sin(time_1 * 0.69999998807907104), cos(time_1 * 0.5));
    float _S1 = exp(- dot(d_0, d_0) * 6.0);
    vec2 g_0 = (uv_0 + d_0 * 0.60000002384185791 * _S1) * 6.0;
    float s_0 = sin(g_0.x * 3.1415927410125732) * sin(g_0.y * 3.1415927410125732);
    float w_0 = (fwidth((s_0)));
    return vec4(mix(vec3(0.10000000149011612, 0.10000000149011612, 0.15000000596046448), vec3(0.94999998807907104, 0.89999997615814209, 0.80000001192092896), vec3(smoothstep(- w_0, w_0, s_0))) * (1.0 - 0.30000001192092896 * _S1), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S2 = gl_FragCoord.x;
    float _S3;
    if((u_0.flipY_0) > 0.5)
    {
        _S3 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S3 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S2, _S3), u_0.resolution_0, u_0.time_0);
    return;
}

