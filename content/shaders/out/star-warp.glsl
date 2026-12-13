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

float hash21_0(vec2 p_1)
{
    float _S2 = p_1.x;
    vec3 q_2 = fract(vec3(_S2, p_1.y, _S2) * 0.1031000018119812);
    vec3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688);
    return fract((q_3.x + q_3.y) * q_3.z);
}

vec3 tonemap_0(vec3 c_0)
{
    vec3 _S3 = max(c_0, vec3(0.0));
    return _S3 / (1.0 + _S3);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 _S4 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 _S5 = vec3(0.0, 0.0, 0.0);
    int i_0 = 0;
    vec3 col_0 = _S5;
    for(;;)
    {
        if(i_0 < 6)
        {
        }
        else
        {
            break;
        }
        float _S6 = float(i_0);
        float depth_0 = fract(_S6 / 6.0 - time_1 * 0.11999999731779099);
        vec2 p_2 = _S4 * mix(16.0, 0.60000002384185791, depth_0) + _S6 * 37.0;
        vec2 ip_0 = floor(p_2);
        vec3 col_1 = col_0 + 0.019999999552965164 / (length(fract(p_2) - 0.5 - (hash22_0(ip_0) - 0.5) * 0.69999998807907104) + 0.019999999552965164) * step(0.69999998807907104, hash21_0(ip_0 + 3.0)) * (depth_0 * smoothstep(1.0, 0.89999997615814209, depth_0)) * mix(vec3(0.60000002384185791, 0.69999998807907104, 1.0), vec3(1.0, 0.85000002384185791, 0.69999998807907104), vec3(hash21_0(ip_0)));
        i_0 = i_0 + 1;
        col_0 = col_1;
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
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

