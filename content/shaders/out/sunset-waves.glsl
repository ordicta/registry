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
    vec2 uv_0 = fragCoord_0 / res_0;
    float _S1 = uv_0.y;
    float _S2 = length((uv_0 - vec2(0.5, 0.55000001192092896)) * vec2(res_0.x / res_0.y, 1.0));
    vec3 _S3 = mix(mix(vec3(1.0, 0.55000001192092896, 0.30000001192092896), vec3(0.25, 0.10000000149011612, 0.34999999403953552), vec3(_S1)) + vec3(1.0, 0.69999998807907104, 0.40000000596046448) * exp(- _S2 * 6.0) * 0.80000001192092896, vec3(1.0, 0.94999998807907104, 0.80000001192092896), vec3(smoothstep(0.079999998211860657, 0.075000002980232239, _S2)));
    int i_0 = 0;
    vec3 col_0 = _S3;
    for(;;)
    {
        if(i_0 < 7)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S4 = uv_0.x;
        float y_0 = 0.5 - fi_0 * 0.070000000298023224 + 0.014999999664723873 * sin(_S4 * (8.0 + fi_0 * 3.0) + time_1 * (0.5 + fi_0 * 0.30000001192092896)) + 0.0080000003799796104 * sin(_S4 * 23.0 - time_1 * (1.0 + fi_0 * 0.40000000596046448));
        vec3 _S5 = mix(col_0, mix(vec3(0.55000001192092896, 0.25, 0.40000000596046448), vec3(0.05000000074505806, 0.05000000074505806, 0.15000000596046448), vec3(fi_0 / 6.0)), vec3(smoothstep(y_0 + 0.0030000000260770321, y_0 - 0.0030000000260770321, _S1)));
        i_0 = i_0 + 1;
        col_0 = _S5;
    }
    return vec4(col_0, 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S6 = gl_FragCoord.x;
    float _S7;
    if((u_0.flipY_0) > 0.5)
    {
        _S7 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S7 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S6, _S7), u_0.resolution_0, u_0.time_0);
    return;
}

