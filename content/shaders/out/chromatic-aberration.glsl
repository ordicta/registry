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
vec3 caScene_0(vec2 p_0, float t_0)
{
    float r_0 = length(p_0);
    vec2 g_0 = abs(fract(p_0 * 2.0 + 0.5) - 0.5);
    return mix(vec3(0.039999999105930328, 0.039999999105930328, 0.059999998658895493) + vec3(0.89999997615814209, 0.89999997615814209, 0.94999998807907104) * smoothstep(0.059999998658895493, 0.0, abs(fract(r_0 * 4.0 - t_0 * 0.30000001192092896) - 0.5) - 0.30000001192092896) * 0.80000001192092896, vec3(1.0, 0.80000001192092896, 0.20000000298023224), vec3(step(0.5, fract((atan((p_0.y),(p_0.x))) / 6.2831854820251465 * 24.0 + t_0 * 0.05000000074505806)) * smoothstep(0.20000000298023224, 0.25, r_0) * smoothstep(1.6000000238418579, 1.5, r_0) * 0.34999999403953552)) + smoothstep(0.029999999329447746, 0.0, min(g_0.x, g_0.y)) * 0.25;
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = fragCoord_0 / res_0;
    float _S1 = res_0.y;
    vec2 p_1 = (2.0 * fragCoord_0 - res_0) / _S1;
    vec2 fromC_0 = uv_0 - 0.5;
    vec3 col_0;
    vec2 _S2 = fromC_0 * ((0.02500000037252903 + 0.019999999552965164 * sin(time_1 * 0.69999998807907104)) * dot(fromC_0, fromC_0) * 4.0);
    col_0[0] = caScene_0((2.0 * (uv_0 + _S2) * res_0 - res_0) / _S1, time_1).x;
    col_0[1] = caScene_0(p_1, time_1).y;
    col_0[2] = caScene_0((2.0 * (uv_0 - _S2) * res_0 - res_0) / _S1, time_1).z;
    return vec4(col_0, 1.0);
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

