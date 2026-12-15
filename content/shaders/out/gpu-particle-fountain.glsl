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

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float modf1_0(float x_1, float y_0)
{
    return x_1 - y_0 * floor(x_1 / y_0);
}

vec3 tonemap_0(vec3 c_0)
{
    vec3 _S2 = max(c_0, vec3(0.0));
    return _S2 / (1.0 + _S2);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec3 _S3 = mix(vec3(0.019999999552965164, 0.019999999552965164, 0.05000000074505806), vec3(0.05000000074505806, 0.029999999329447746, 0.079999998211860657), vec3(p_1.y * 0.5 + 0.5));
    int i_0 = 0;
    vec3 col_0 = _S3;
    for(;;)
    {
        if(i_0 < 700)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float life_0 = 2.2000000476837158 + hash21_0(vec2(fi_0, 1.0)) * 0.80000001192092896;
        float age_0 = modf1_0(time_1 + hash21_0(vec2(fi_0, 2.0)) * life_0, life_0);
        float a_0 = (hash21_0(vec2(fi_0, 3.0)) - 0.5) * 1.2000000476837158;
        float depth_0 = hash21_0(vec2(fi_0, 5.0));
        const vec2 _S4 = vec2(0.0, -0.89999997615814209);
        vec2 pos_0 = _S4 + vec2(sin(a_0), cos(a_0) * 1.2999999523162842) * (1.6000000238418579 + hash21_0(vec2(fi_0, 4.0))) * age_0 + _S4 * age_0 * age_0;
        pos_0[0] = pos_0[0] + (depth_0 - 0.5) * 0.30000001192092896 * age_0;
        vec2 d_0 = p_1 - pos_0;
        float size_0 = 0.0060000000521540642 + 0.0060000000521540642 * depth_0;
        vec3 col_1 = col_0 + mix(vec3(1.0, 0.89999997615814209, 0.5), vec3(0.89999997615814209, 0.25, 0.10000000149011612), vec3(age_0 / life_0)) * (size_0 * 0.019999999552965164 / (dot(d_0, d_0) + size_0 * 0.012000000104308128)) * ((1.0 - age_0 / life_0) * smoothstep(0.0, 0.05000000074505806, age_0)) * 0.89999997615814209 * (0.5 + depth_0);
        i_0 = i_0 + 1;
        col_0 = col_1;
    }
    vec2 _S5 = (p_1 - vec2(0.0, -0.92000001668930054)) * vec2(0.40000000596046448, 1.0);
    return vec4(gammaOut_0(tonemap_0(col_0 + vec3(0.40000000596046448, 0.5, 0.80000001192092896) * 0.0020000000949949026 / (dot(_S5, _S5) + 0.0020000000949949026))), 1.0);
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

