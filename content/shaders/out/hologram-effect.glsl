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

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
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

vec2 rot_0(vec2 p_1, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S2 = p_1.x;
    float _S3 = p_1.y;
    return vec2(c_1 * _S2 - s_0 * _S3, s_0 * _S2 + c_1 * _S3);
}

float sdBox3_0(vec3 p_2, vec3 b_0)
{
    vec3 q_2 = abs(p_2) - b_0;
    return length(max(q_2, vec3(0.0))) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0);
}

float holoSdf_0(vec3 p_3, float t_0)
{
    float body_0 = length((p_3 - vec3(0.0, -0.10000000149011612, 0.0)) * vec3(1.0, 0.75, 1.0)) - 0.55000001192092896;
    vec3 _S4 = p_3 - vec3(0.0, 0.75, 0.0);
    vec3 hd_0 = _S4;
    hd_0.xz = rot_0(_S4.xz, sin(t_0 * 0.69999998807907104) * 0.5);
    float head_0 = sdBox3_0(hd_0, vec3(0.2800000011920929, 0.2199999988079071, 0.25)) - 0.059999998658895493;
    float _S5 = 0.10000000149011612 * sin(t_0 * 2.0);
    vec3 _S6 = p_3 - vec3(-0.69999998807907104, _S5, 0.0);
    vec3 armL_0 = _S6;
    armL_0.xy = rot_0(_S6.xy, 0.30000001192092896);
    vec3 _S7 = p_3 - vec3(0.69999998807907104, 0.0 - _S5, 0.0);
    vec3 armR_0 = _S7;
    armR_0.xy = rot_0(_S7.xy, -0.30000001192092896);
    const vec3 _S8 = vec3(0.10000000149011612, 0.34999999403953552, 0.10000000149011612);
    return min(min(body_0, head_0), min(min(sdBox3_0(armL_0, _S8), sdBox3_0(armR_0, _S8)) - 0.05000000074505806, length(vec3(p_3.x, (p_3.y + 1.0) * 3.0, p_3.z)) - 0.80000001192092896));
}

vec3 tonemap_0(vec3 c_2)
{
    vec3 _S9 = max(c_2, vec3(0.0));
    return _S9 / (1.0 + _S9);
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    float _S10 = floor(time_1 * 12.0);
    uv_1[0] = uv_1[0] + step(0.97000002861022949, hash21_0(vec2(floor(fragCoord_0.y / 6.0), _S10))) * (hash21_0(vec2(_S10, 3.0)) - 0.5) * 0.079999998211860657;
    const vec3 ro_1 = vec3(0.0, 0.30000001192092896, 3.5999999046325684);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 0.0, 0.0), camRay_0(uv_1, 1.7999999523162842));
    const vec3 col_0 = vec3(0.0099999997764825821, 0.019999999552965164, 0.039999999105930328);
    int i_0 = 0;
    float d_0 = 0.0;
    for(;;)
    {
        if(i_0 < 80)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float h_0 = holoSdf_0(ro_1 + rd_0 * d_0, time_1);
        if(h_0 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float d_1 = d_0 + h_0;
        if(d_1 > 8.0)
        {
            hit_0 = 0.0;
            d_0 = d_1;
            break;
        }
        i_0 = i_0 + 1;
        d_0 = d_1;
    }
    const vec3 holo_0 = vec3(0.20000000298023224, 0.85000002384185791, 1.0);
    vec3 col_1;
    if(hit_0 > 0.5)
    {
        vec3 p_4 = ro_1 + rd_0 * d_0;
        const vec3 _S11 = vec3(0.0020000000949949026, 0.0, 0.0);
        const vec3 _S12 = vec3(0.0, 0.0020000000949949026, 0.0);
        const vec3 _S13 = vec3(0.0, 0.0, 0.0020000000949949026);
        float _S14 = p_4.y;
        col_1 = col_0 + holo_0 * (0.15000000596046448 + 0.85000002384185791 * pow(1.0 - saturate_1(dot(normalize(vec3(holoSdf_0(p_4 + _S11, time_1) - holoSdf_0(p_4 - _S11, time_1), holoSdf_0(p_4 + _S12, time_1) - holoSdf_0(p_4 - _S12, time_1), holoSdf_0(p_4 + _S13, time_1) - holoSdf_0(p_4 - _S13, time_1))), - rd_0)), 1.7999999523162842)) * (0.60000002384185791 + 0.40000000596046448 * sin(_S14 * 90.0 - time_1 * 6.0)) * (0.89999997615814209 + 0.10000000149011612 * sin(time_1 * 40.0) * hash21_0(vec2(floor(time_1 * 20.0), 1.0))) * (1.0 + smoothstep(0.079999998211860657, 0.0, abs(fract(_S14 * 0.40000000596046448 - time_1 * 0.30000001192092896) - 0.5)) * 0.80000001192092896) + holo_0 * 0.079999998211860657;
    }
    else
    {
        col_1 = col_0;
    }
    return vec4(gammaOut_0(tonemap_0(col_1 + holo_0 * (exp(- abs(uv_1.y + 0.94999998807907104) * 12.0) * smoothstep(1.2000000476837158, 0.20000000298023224, abs(uv_1.x))) * 0.34999999403953552)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S15 = gl_FragCoord.x;
    float _S16;
    if((u_0.flipY_0) > 0.5)
    {
        _S16 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S16 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S15, _S16), u_0.resolution_0, u_0.time_0);
    return;
}

