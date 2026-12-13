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

vec2 hash22_0(vec2 p_1)
{
    float _S2 = p_1.x;
    vec3 q_2 = fract(vec3(_S2, p_1.y, _S2) * vec3(0.1031000018119812, 0.10300000011920929, 0.097300000488758087));
    vec3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688);
    return fract((q_3.xx + q_3.yz) * q_3.zy);
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float _S3 = res_0.y;
    vec2 _S4 = fragCoord_0 / _S3;
    vec3 _S5 = mix(vec3(0.019999999552965164, 0.029999999329447746, 0.079999998211860657), vec3(0.11999999731779099, 0.15000000596046448, 0.25), vec3(fragCoord_0.y / _S3));
    int l_0 = 0;
    vec3 col_0 = _S5;
    for(;;)
    {
        if(l_0 < 6)
        {
        }
        else
        {
            break;
        }
        float fl_0 = float(l_0);
        float _S6 = fl_0 * 0.11999999731779099;
        vec2 p_2 = _S4 * (4.0 + fl_0 * 3.0) + vec2(sin(time_1 * 0.30000001192092896 + fl_0) * 0.5, time_1 * (1.2000000476837158 - _S6));
        vec2 ip_0 = floor(p_2);
        float size_0 = 0.059999998658895493 + 0.059999998658895493 * (1.0 - fl_0 / 6.0);
        vec3 col_1 = col_0 + step(0.60000002384185791, hash21_0(ip_0 + fl_0 * 13.0)) * smoothstep(size_0, size_0 * 0.30000001192092896, length(fract(p_2) - 0.5 - (hash22_0(ip_0 + fl_0 * 7.0) - 0.5) * 0.60000002384185791)) * (1.0 - _S6);
        l_0 = l_0 + 1;
        col_0 = col_1;
    }
    return vec4(col_0, 1.0);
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

