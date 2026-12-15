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

vec3 palette_0(float t_0, vec3 a_0, vec3 b_0, vec3 c_0, vec3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465 * (c_0 * t_0 + d_0));
}

vec3 rainbow_0(float t_1)
{
    const vec3 _S1 = vec3(0.5, 0.5, 0.5);
    return palette_0(t_1, _S1, _S1, vec3(1.0, 1.0, 1.0), vec3(0.0, 0.33000001311302185, 0.67000001668930054));
}

float hash21_0(vec2 p_0)
{
    float _S2 = p_0.x;
    vec3 q_0 = fract(vec3(_S2, p_0.y, _S2) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

vec3 lamps_0(vec2 p_1, float t_2)
{
    float _S3 = p_1.y;
    vec3 _S4 = vec3(0.0099999997764825821, 0.012000000104308128, 0.02500000037252903) + vec3(0.019999999552965164, 0.0099999997764825821, 0.029999999329447746) * (_S3 + 1.0);
    int i_0 = 0;
    vec3 col_0 = _S4;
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
        float d_1 = length(p_1 - vec2(-2.4000000953674316 + fi_0 * 0.80000001192092896, 0.34999999403953552 * sin(fi_0 * 1.7000000476837158 + t_2 * 0.5) - 0.10000000149011612));
        vec3 tint_0 = rainbow_0(fi_0 * 0.14000000059604645 + 0.019999999552965164 * t_2);
        vec3 col_1 = col_0 + tint_0 * 0.0040000001899898052 / (d_1 * d_1 + 0.00060000002849847078) + tint_0 * 3.0 * smoothstep(0.070000000298023224, 0.05000000074505806, d_1);
        i_0 = i_0 + 1;
        col_0 = col_1;
    }
    if(_S3 < -0.55000001192092896)
    {
        col_0 = col_0 * 0.40000000596046448;
    }
    return col_0 + vec3(1.0, 0.80000001192092896, 0.40000000596046448) * (step(0.81999999284744263, hash21_0(floor(p_1 * 6.0))) * step(_S3, -0.30000001192092896) * step(-0.94999998807907104, _S3)) * 1.5 * step(abs(fract(p_1.x * 6.0) - 0.5), 0.30000001192092896) * step(abs(fract(_S3 * 6.0) - 0.5), 0.30000001192092896);
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S5 = max(c_1, vec3(0.0));
    return _S5 / (1.0 + _S5);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_2 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec3 base_0 = lamps_0(p_2, time_1);
    const vec3 _S6 = vec3(0.0, 0.0, 0.0);
    int r_0 = 1;
    vec3 bloom_0 = _S6;
    float wsum_0 = 0.0;
    for(;;)
    {
        if(r_0 <= 5)
        {
        }
        else
        {
            break;
        }
        float _S7 = float(r_0);
        float _S8 = 0.012000000104308128 * _S7 * _S7;
        int _S9 = 6 + r_0 * 4;
        int k_0 = 0;
        for(;;)
        {
            if(k_0 < _S9)
            {
            }
            else
            {
                break;
            }
            float a_1 = 6.2831854820251465 * (float(k_0) + 0.5 * _S7) / float(_S9);
            vec3 s_0 = lamps_0(p_2 + vec2(cos(a_1), sin(a_1)) * _S8, time_1);
            float w_0 = exp(- _S7 * 0.44999998807907104);
            vec3 bloom_1 = bloom_0 + s_0 * smoothstep(0.80000001192092896, 1.6000000238418579, dot(s_0, vec3(0.2125999927520752, 0.71520000696182251, 0.072200000286102295))) * w_0;
            float wsum_1 = wsum_0 + w_0;
            k_0 = k_0 + 1;
            bloom_0 = bloom_1;
            wsum_0 = wsum_1;
        }
        r_0 = r_0 + 1;
    }
    return vec4(gammaOut_0(tonemap_0(base_0 + bloom_0 / wsum_0 * 2.2000000476837158)), 1.0);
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

