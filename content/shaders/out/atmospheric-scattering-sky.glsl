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

vec2 raySphere2_0(vec3 ro_0, vec3 rd_0, float r_0)
{
    float b_0 = dot(ro_0, rd_0);
    float h_0 = b_0 * b_0 - (dot(ro_0, ro_0) - r_0 * r_0);
    if(h_0 < 0.0)
    {
        return vec2(1.0e+09, -1.0e+09);
    }
    float h_1 = sqrt(h_0);
    float _S1 = - b_0;
    return vec2(_S1 - h_1, _S1 + h_1);
}

vec3 atmosphere_0(vec3 ro_1, vec3 rd_1, vec3 sun_0)
{
    bool blocked_0;
    vec2 at_0 = raySphere2_0(ro_1, rd_1, 6.471e+06);
    float _S2 = at_0.y;
    if(_S2 < 0.0)
    {
        return vec3(0.0, 0.0, 0.0);
    }
    float _S3 = raySphere2_0(ro_1, rd_1, 6.371e+06).x;
    float tEnd_0;
    if(_S3 > 0.0)
    {
        tEnd_0 = min(_S2, _S3);
    }
    else
    {
        tEnd_0 = _S2;
    }
    float _S4 = max(at_0.x, 0.0);
    float _S5 = (tEnd_0 - _S4) / 16.0;
    const vec3 br_0 = vec3(5.80000005356851034e-06, 1.3500000022759195e-05, 3.310000101919286e-05);
    float mu_0 = dot(rd_1, sun_0);
    float _S6 = 1.0 + mu_0 * mu_0;
    float pr_0 = 0.059683103114366531 * _S6;
    float pm_0 = 0.11936620622873306 * (0.42239999771118164 * _S6) / (2.5776000022888184 * pow(1.5776000022888184 - 1.5199999809265137 * mu_0, 1.5));
    const vec3 _S7 = vec3(0.0, 0.0, 0.0);
    int i_0 = 0;
    float odR_0 = 0.0;
    float odM_0 = 0.0;
    vec3 sumR_0 = _S7;
    vec3 sumM_0 = _S7;
    for(;;)
    {
        if(i_0 < 16)
        {
        }
        else
        {
            break;
        }
        vec3 p_0 = ro_1 + rd_1 * (_S4 + (float(i_0) + 0.5) * _S5);
        float _S8 = - (length(p_0) - 6.371e+06);
        float hr_0 = exp(_S8 / 8000.0) * _S5;
        float hm_0 = exp(_S8 / 1200.0) * _S5;
        float odR_1 = odR_0 + hr_0;
        float odM_1 = odM_0 + hm_0;
        float _S9 = raySphere2_0(p_0, sun_0, 6.471e+06).y / 8.0;
        int j_0 = 0;
        float odRl_0 = 0.0;
        float odMl_0 = 0.0;
        for(;;)
        {
            if(j_0 < 8)
            {
            }
            else
            {
                blocked_0 = false;
                break;
            }
            float hq_0 = length(p_0 + sun_0 * (float(j_0) + 0.5) * _S9) - 6.371e+06;
            if(hq_0 < 0.0)
            {
                blocked_0 = true;
                break;
            }
            float _S10 = - hq_0;
            float odRl_1 = odRl_0 + exp(_S10 / 8000.0) * _S9;
            float odMl_1 = odMl_0 + exp(_S10 / 1200.0) * _S9;
            j_0 = j_0 + 1;
            odRl_0 = odRl_1;
            odMl_0 = odMl_1;
        }
        if(blocked_0)
        {
            i_0 = i_0 + 1;
            odR_0 = odR_1;
            odM_0 = odM_1;
            continue;
        }
        vec3 att_0 = exp(- (br_0 * (odR_1 + odRl_0) + 2.3099999452824704e-05 * (odM_1 + odMl_0)));
        vec3 sumM_1 = sumM_0 + hm_0 * att_0;
        sumR_0 = sumR_0 + hr_0 * att_0;
        sumM_0 = sumM_1;
        i_0 = i_0 + 1;
        odR_0 = odR_1;
        odM_0 = odM_1;
    }
    return 22.0 * (sumR_0 * br_0 * pr_0 + sumM_0 * 2.0999999833293259e-05 * pm_0);
}

vec3 tonemap_0(vec3 c_0)
{
    vec3 _S11 = max(c_0, vec3(0.0));
    return _S11 / (1.0 + _S11);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec3 rd_2 = normalize(vec3(uv_0.x, uv_0.y + 0.31999999284744263, 1.2999999523162842));
    vec3 sun_1 = normalize(vec3(0.34999999403953552, 0.55000001192092896 * sin(time_1 * 0.11999999731779099) + 0.25, 1.0));
    const vec3 ro_2 = vec3(0.0, 6.371002e+06, 0.0);
    float _S12 = rd_2.y;
    vec3 col_0;
    if(_S12 < 0.0)
    {
        col_0 = mix(atmosphere_0(ro_2, normalize(vec3(rd_2.x, 0.0010000000474974513, rd_2.z)), sun_1) * 0.5, vec3(0.079999998211860657, 0.090000003576278687, 0.070000000298023224) * (1.0 + saturate_1(sun_1.y) * 2.0), vec3(saturate_1(- _S12 * 6.0)));
    }
    else
    {
        col_0 = atmosphere_0(ro_2, rd_2, sun_1);
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S13 = gl_FragCoord.x;
    float _S14;
    if((u_0.flipY_0) > 0.5)
    {
        _S14 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S14 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S13, _S14), u_0.resolution_0, u_0.time_0);
    return;
}

