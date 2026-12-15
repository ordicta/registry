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

float hash31_0(vec3 p_0)
{
    vec3 _S1 = fract(p_0 * 0.31830990314483643 + 0.10000000149011612) * 17.0;
    float _S2 = _S1.x;
    float _S3 = _S1.y;
    float _S4 = _S1.z;
    return fract(_S2 * _S3 * _S4 * (_S2 + _S3 + _S4));
}

float vnoise3_0(vec3 p_1)
{
    vec3 i_0 = floor(p_1);
    vec3 f_1 = fract(p_1);
    vec3 u_1 = f_1 * f_1 * (3.0 - 2.0 * f_1);
    float _S5 = u_1.x;
    float _S6 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3(1.0, 0.0, 0.0)), _S5), mix(hash31_0(i_0 + vec3(0.0, 1.0, 0.0)), hash31_0(i_0 + vec3(1.0, 1.0, 0.0)), _S5), _S6), mix(mix(hash31_0(i_0 + vec3(0.0, 0.0, 1.0)), hash31_0(i_0 + vec3(1.0, 0.0, 1.0)), _S5), mix(hash31_0(i_0 + vec3(0.0, 1.0, 1.0)), hash31_0(i_0 + vec3(1.0, 1.0, 1.0)), _S5), _S6), u_1.z);
}

float fbm3_0(vec3 p_2)
{
    vec3 _S7 = p_2;
    int i_1 = 0;
    float a_0 = 0.5;
    float s_0 = 0.0;
    for(;;)
    {
        if(i_1 < 5)
        {
        }
        else
        {
            break;
        }
        float s_1 = s_0 + a_0 * vnoise3_0(_S7);
        vec3 _S8 = _S7 * 2.0299999713897705 + 11.699999809265137;
        float a_1 = a_0 * 0.5;
        int _S9 = i_1 + 1;
        _S7 = _S8;
        i_1 = _S9;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

float dissSdf_0(vec3 p_3, float t_0)
{
    return length(p_3) - 1.0 - 0.079999998211860657 * fbm3_0(p_3 * 2.5 + t_0 * 0.10000000149011612);
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S10 = max(c_1, vec3(0.0));
    return _S10 / (1.0 + _S10);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec3 col_0;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_1 = vec3(0.0, 0.30000001192092896, 3.2000000476837158);
    vec3 _S11 = lookDir_0(ro_1, vec3(0.0, 0.0, 0.0), camRay_0(uv_1, 1.7999999523162842));
    vec3 bg_0 = mix(vec3(0.079999998211860657, 0.070000000298023224, 0.10000000149011612), vec3(0.019999999552965164, 0.019999999552965164, 0.039999999105930328), vec3(uv_1.y * 0.5 + 0.5));
    float _S12 = 0.43999999761581421 + 0.10000000149011612 * sin(time_1 * 0.5);
    int i_2 = 0;
    float d_0 = 0.0;
    for(;;)
    {
        if(i_2 < 120)
        {
        }
        else
        {
            col_0 = bg_0;
            break;
        }
        vec3 p_4 = ro_1 + _S11 * d_0;
        float h_0 = dissSdf_0(p_4, time_1);
        if(h_0 < 0.0010000000474974513)
        {
            float nz_0 = fbm3_0(p_4 * 2.2000000476837158) * 0.80000001192092896 + fbm3_0(p_4 * 6.0) * 0.20000000298023224;
            if(nz_0 > _S12)
            {
                const vec3 _S13 = vec3(0.0020000000949949026, 0.0, 0.0);
                const vec3 _S14 = vec3(0.0, 0.0020000000949949026, 0.0);
                const vec3 _S15 = vec3(0.0, 0.0, 0.0020000000949949026);
                col_0 = mix(mix(vec3(0.34999999403953552, 0.33000001311302185, 0.31999999284744263), vec3(0.60000002384185791, 0.57999998331069946, 0.55000001192092896), vec3(fbm3_0(p_4 * 8.0))) * (0.20000000298023224 + 0.80000001192092896 * saturate_1(dot(normalize(vec3(dissSdf_0(p_4 + _S13, time_1) - dissSdf_0(p_4 - _S13, time_1), dissSdf_0(p_4 + _S14, time_1) - dissSdf_0(p_4 - _S14, time_1), dissSdf_0(p_4 + _S15, time_1) - dissSdf_0(p_4 - _S15, time_1))), normalize(vec3(0.60000002384185791, 0.69999998807907104, 0.5))))), mix(vec3(3.0, 0.40000000596046448, 0.05000000074505806), vec3(4.0, 2.5, 0.60000002384185791), vec3(smoothstep(_S12 + 0.029999999329447746, _S12, nz_0))), vec3(1.0 - smoothstep(_S12, _S12 + 0.079999998211860657, nz_0)));
                break;
            }
            d_0 = d_0 + 0.0099999997764825821;
        }
        else
        {
            d_0 = d_0 + h_0 * 0.69999998807907104;
        }
        if(d_0 > 8.0)
        {
            col_0 = bg_0;
            break;
        }
        i_2 = i_2 + 1;
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S16 = gl_FragCoord.x;
    float _S17;
    if((u_0.flipY_0) > 0.5)
    {
        _S17 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S17 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S16, _S17), u_0.resolution_0, u_0.time_0);
    return;
}

