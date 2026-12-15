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

float saturate_1(float x_1)
{
    return clamp(x_1, 0.0, 1.0);
}

vec3 camRay_0(vec2 uv_0, float fov_0)
{
    return normalize(vec3(uv_0, fov_0));
}

vec3 lookDir_0(vec3 ro_0, vec3 ta_0, vec3 c_0)
{
    vec3 f_0 = normalize(ta_0 - ro_0);
    vec3 r_0 = normalize(cross(vec3(0.0, 1.0, 0.0), f_0));
    return normalize(r_0 * c_0.x + cross(f_0, r_0) * c_0.y + f_0 * c_0.z);
}

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(vec2 p_1)
{
    vec2 i_0 = floor(p_1);
    vec2 f_1 = fract(p_1);
    vec2 u_1 = f_1 * f_1 * (3.0 - 2.0 * f_1);
    float _S2 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2(1.0, 0.0)), _S2), mix(hash21_0(i_0 + vec2(0.0, 1.0)), hash21_0(i_0 + vec2(1.0, 1.0)), _S2), u_1.y);
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S3 = max(c_1, vec3(0.0));
    return _S3 / (1.0 + _S3);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    const vec3 ro_1 = vec3(0.0, 2.5999999046325684, 3.2000000476837158);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 0.0, 0.0), camRay_0((2.0 * fragCoord_0 - res_0) / res_0.y, 1.8999999761581421));
    const vec3 bg_0 = vec3(0.039999999105930328, 0.045000001788139343, 0.059999998658895493);
    float _S4 = rd_0.y;
    if(_S4 > -0.0099999997764825821)
    {
        return vec4(bg_0, 1.0);
    }
    vec3 p_2 = ro_1 + rd_0 * (-2.5999999046325684 / _S4);
    float r_1 = length(p_2.xz);
    if(r_1 > 1.6000000238418579)
    {
        return vec4(bg_0 + vec3(0.019999999552965164, 0.019999999552965164, 0.019999999552965164) * (1.0 - saturate_1(r_1 / 5.0)), 1.0);
    }
    const vec3 n_0 = vec3(0.0, 1.0, 0.0);
    float ang_0 = (atan((p_2.z),(p_2.x))) + time_1 * 0.25;
    float _S5 = sin(ang_0);
    float _S6 = cos(ang_0);
    float grain_0 = vnoise_0(vec2(ang_0 * 60.0, r_1 * 3.0)) * 0.5 + vnoise_0(vec2(ang_0 * 140.0, r_1 * 2.0)) * 0.5;
    float _S7 = time_1 * 0.40000000596046448;
    vec3 l_0 = normalize(vec3(sin(_S7) * 0.80000001192092896, 0.89999997615814209, cos(_S7) * 0.80000001192092896));
    float tdoth_0 = dot(normalize(vec3(- _S5, 0.0, _S6) + n_0 * 0.0 + vec3(_S6, 0.0, _S5) * (grain_0 - 0.5) * 0.079999998211860657), normalize(l_0 + - rd_0));
    float sinTH_0 = sqrt(max(1.0 - tdoth_0 * tdoth_0, 0.0));
    float edge_0 = 1.0 - smoothstep(1.5, 1.6000000238418579, r_1);
    return vec4(gammaOut_0(tonemap_0(mix(bg_0, (vec3(0.56000000238418579, 0.56999999284744263, 0.60000002384185791) * (0.11999999731779099 + 0.44999998807907104 * saturate_1(dot(n_0, l_0))) + vec3(1.0, 0.98000001907348633, 0.94999998807907104) * (pow(sinTH_0, 90.0) * (0.60000002384185791 + 0.80000001192092896 * grain_0) * 1.2999999523162842 + pow(sinTH_0, 12.0) * 0.15000000596046448) * edge_0) * (0.85000002384185791 + 0.15000000596046448 * smoothstep(0.0, 0.30000001192092896, r_1)), vec3(edge_0)) * 1.2999999523162842)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S8 = gl_FragCoord.x;
    float _S9;
    if((u_0.flipY_0) > 0.5)
    {
        _S9 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S9 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S8, _S9), u_0.resolution_0, u_0.time_0);
    return;
}

