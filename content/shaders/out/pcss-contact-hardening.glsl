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

vec2 rot_0(vec2 p_0, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

float sdBox3_0(vec3 p_1, vec3 b_0)
{
    vec3 q_0 = abs(p_1) - b_0;
    return length(max(q_0, vec3(0.0))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0);
}

float sdTorus3_0(vec3 p_2, vec2 t_0)
{
    return length(vec2(length(p_2.xz) - t_0.x, p_2.y)) - t_0.y;
}

float sceneId_0(vec3 p_3, float t_1, out float id_0)
{
    float d_0 = p_3.y;
    id_0 = 0.0;
    float s_1 = length(p_3 - vec3(-1.1000000238418579, 0.69999998807907104, 0.20000000298023224)) - 0.69999998807907104;
    float d_1;
    if(s_1 < d_0)
    {
        id_0 = 1.0;
        d_1 = s_1;
    }
    else
    {
        d_1 = d_0;
    }
    vec3 _S3 = p_3 - vec3(0.34999999403953552, 0.55000001192092896, -0.89999997615814209);
    vec3 b_1 = _S3;
    b_1.xz = rot_0(_S3.xz, t_1 * 0.40000000596046448);
    float bx_0 = sdBox3_0(b_1, vec3(0.5, 0.55000001192092896, 0.5)) - 0.039999999105930328;
    if(bx_0 < d_1)
    {
        id_0 = 2.0;
        d_1 = bx_0;
    }
    vec3 _S4 = p_3 - vec3(1.3500000238418579, 0.31999999284744263, 0.55000001192092896);
    vec3 o_0 = _S4;
    o_0.xy = rot_0(_S4.xy, 0.89999997615814209 + 0.30000001192092896 * sin(t_1 * 0.5));
    float tr_0 = sdTorus3_0(o_0, vec2(0.44999998807907104, 0.18000000715255737));
    if(tr_0 < d_1)
    {
        id_0 = 3.0;
        d_1 = tr_0;
    }
    return d_1;
}

float sceneSdf_0(vec3 p_4, float t_2)
{
    float id_1;
    return sceneId_0(p_4, t_2, id_1);
}

float sceneTrace_0(vec3 ro_1, vec3 rd_0, float t_3)
{
    int i_0 = 0;
    float d_2 = 0.0;
    for(;;)
    {
        if(i_0 < 96)
        {
        }
        else
        {
            break;
        }
        float h_0 = sceneSdf_0(ro_1 + rd_0 * d_2, t_3);
        if(h_0 < (0.00079999997979030013 * d_2 + 0.00039999998989515007))
        {
            return d_2;
        }
        float d_3 = d_2 + h_0;
        if(d_3 > 30.0)
        {
            break;
        }
        i_0 = i_0 + 1;
        d_2 = d_3;
    }
    return -1.0;
}

vec3 studioSky_0(vec3 rd_1)
{
    float _S5 = rd_1.y;
    vec3 _S6 = mix(vec3(0.55000001192092896, 0.62000000476837158, 0.72000002861022949), vec3(0.15999999642372131, 0.25999999046325684, 0.47999998927116394), vec3(saturate_1(_S5 * 1.3999999761581421)));
    vec3 c_2;
    if(_S5 < 0.0)
    {
        c_2 = vec3(0.30000001192092896, 0.28999999165534973, 0.2800000011920929);
    }
    else
    {
        c_2 = _S6;
    }
    return c_2;
}

vec3 sceneNormal_0(vec3 p_5, float t_4)
{
    const vec3 _S7 = vec3(0.001500000013038516, 0.0, 0.0);
    const vec3 _S8 = vec3(0.0, 0.001500000013038516, 0.0);
    const vec3 _S9 = vec3(0.0, 0.0, 0.001500000013038516);
    return normalize(vec3(sceneSdf_0(p_5 + _S7, t_4) - sceneSdf_0(p_5 - _S7, t_4), sceneSdf_0(p_5 + _S8, t_4) - sceneSdf_0(p_5 - _S8, t_4), sceneSdf_0(p_5 + _S9, t_4) - sceneSdf_0(p_5 - _S9, t_4)));
}

float sceneShadow_0(vec3 p_6, vec3 l_0, float t_5, float k_0)
{
    float res_0 = 1.0;
    int i_1 = 0;
    float h_1 = 0.019999999552965164;
    for(;;)
    {
        if(i_1 < 40)
        {
        }
        else
        {
            break;
        }
        float d_4 = sceneSdf_0(p_6 + l_0 * h_1, t_5);
        float _S10 = min(res_0, k_0 * d_4 / h_1);
        float h_2 = h_1 + clamp(d_4, 0.0099999997764825821, 0.25);
        bool _S11;
        if(_S10 < 0.0020000000949949026)
        {
            _S11 = true;
        }
        else
        {
            _S11 = h_2 > 8.0;
        }
        if(_S11)
        {
            res_0 = _S10;
            break;
        }
        int _S12 = i_1 + 1;
        res_0 = _S10;
        i_1 = _S12;
        h_1 = h_2;
    }
    return saturate_1(res_0);
}

float areaShadowPCSS_0(vec3 p_7, vec3 l_1, float t_6, out float width_0)
{
    float dd_0;
    vec3 tx_0 = normalize(cross(vec3(0.0, 1.0, 0.0), l_1));
    vec3 _S13 = cross(l_1, tx_0);
    int i_2 = 0;
    float blockerSum_0 = 0.0;
    float blockers_0 = 0.0;
    for(;;)
    {
        if(i_2 < 12)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_2);
        float a_1 = fi_0 * 2.3999629020690918;
        vec3 _S14 = normalize(l_1 + (tx_0 * cos(a_1) + _S13 * sin(a_1)) * (sqrt((fi_0 + 0.5) / 12.0) * 0.25));
        int j_0 = 0;
        dd_0 = 0.019999999552965164;
        for(;;)
        {
            if(j_0 < 48)
            {
            }
            else
            {
                break;
            }
            float h_3 = sceneSdf_0(p_7 + _S14 * dd_0, t_6);
            if(h_3 < 0.0010000000474974513)
            {
                float blockers_1 = blockers_0 + 1.0;
                blockerSum_0 = blockerSum_0 + dd_0;
                blockers_0 = blockers_1;
                break;
            }
            float dd_1 = dd_0 + h_3;
            if(dd_1 > 8.0)
            {
                break;
            }
            j_0 = j_0 + 1;
            dd_0 = dd_1;
        }
        i_2 = i_2 + 1;
    }
    if(blockers_0 < 0.5)
    {
        width_0 = 0.0;
        return 1.0;
    }
    width_0 = clamp(blockerSum_0 / blockers_0 * 0.11999999731779099, 0.004999999888241291, 0.5);
    i_2 = 0;
    dd_0 = 0.0;
    for(;;)
    {
        if(i_2 < 24)
        {
        }
        else
        {
            break;
        }
        float fi_1 = float(i_2);
        float a_2 = fi_1 * 2.3999629020690918 + 1.0;
        if((sceneShadow_0(p_7, normalize(l_1 + (tx_0 * cos(a_2) + _S13 * sin(a_2)) * (sqrt((fi_1 + 0.5) / 24.0) * width_0 * 4.0)), t_6, 1000.0)) > 0.5)
        {
            blockerSum_0 = 1.0;
        }
        else
        {
            blockerSum_0 = 0.0;
        }
        float sum_0 = dd_0 + blockerSum_0;
        i_2 = i_2 + 1;
        dd_0 = sum_0;
    }
    return dd_0 / 24.0;
}

float modf1_0(float x_2, float y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
}

vec3 floorCheck_0(vec3 p_8)
{
    return mix(vec3(0.62000000476837158, 0.60000002384185791, 0.56000000238418579), vec3(0.30000001192092896, 0.30000001192092896, 0.31999999284744263), vec3(modf1_0(floor(p_8.x) + floor(p_8.z), 2.0)));
}

vec3 sceneAlbedo_0(vec3 p_9, float id_2)
{
    if(id_2 < 0.5)
    {
        return floorCheck_0(p_9);
    }
    if(id_2 < 1.5)
    {
        return vec3(0.85000002384185791, 0.25, 0.18000000715255737);
    }
    if(id_2 < 2.5)
    {
        return vec3(0.89999997615814209, 0.72000002861022949, 0.25);
    }
    return vec3(0.20000000298023224, 0.55000001192092896, 0.75);
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_1, float time_1)
{
    const vec3 ro_2 = vec3(0.0, 3.0, 5.0);
    vec3 rd_2 = lookDir_0(ro_2, vec3(0.0, 0.20000000298023224, 0.0), camRay_0((2.0 * fragCoord_0 - res_1) / res_1.y, 1.7999999523162842));
    float d_5 = sceneTrace_0(ro_2, rd_2, time_1);
    vec3 _S15 = studioSky_0(rd_2);
    vec3 l_2 = normalize(vec3(0.60000002384185791, 0.89999997615814209, 0.30000001192092896));
    vec3 col_0;
    if(d_5 > 0.0)
    {
        vec3 p_10 = ro_2 + rd_2 * d_5;
        float id_3;
        float _S16 = sceneId_0(p_10, time_1, id_3);
        vec3 n_0 = sceneNormal_0(p_10, time_1);
        float w_0;
        col_0 = sceneAlbedo_0(p_10, id_3) * (0.15000000596046448 + 0.85000002384185791 * saturate_1(dot(n_0, l_2)) * areaShadowPCSS_0(p_10 + n_0 * 0.0099999997764825821, l_2, time_1, w_0));
    }
    else
    {
        col_0 = _S15;
    }
    return vec4(gammaOut_0(col_0), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S17 = gl_FragCoord.x;
    float _S18;
    if((u_0.flipY_0) > 0.5)
    {
        _S18 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S18 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S17, _S18), u_0.resolution_0, u_0.time_0);
    return;
}

