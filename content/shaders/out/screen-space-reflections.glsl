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

float sphHit_0(vec3 ro_1, vec3 rd_0, vec3 c_1, float r_1)
{
    vec3 oc_0 = ro_1 - c_1;
    float b_0 = dot(oc_0, rd_0);
    float h_0 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if(h_0 < 0.0)
    {
        return -1.0;
    }
    return - b_0 - sqrt(h_0);
}

struct Hit_0
{
    float t_0;
    vec3 p_0;
    vec3 n_0;
    float id_0;
};

Hit_0 studioHit_0(vec3 ro_2, vec3 rd_1, float t_1)
{
    Hit_0 h_1;
    h_1.t_0 = 1.0e+09;
    h_1.id_0 = -1.0;
    h_1.p_0 = vec3(0.0, 0.0, 0.0);
    const vec3 _S1 = vec3(0.0, 1.0, 0.0);
    h_1.n_0 = _S1;
    float _S2 = rd_1.y;
    bool _S3;
    if(_S2 < -9.9999997473787516e-05)
    {
        float tp_0 = - ro_2.y / _S2;
        if(tp_0 > 0.0)
        {
            _S3 = tp_0 < (h_1.t_0);
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            h_1.t_0 = tp_0;
            h_1.id_0 = 0.0;
            h_1.n_0 = _S1;
        }
    }
    const vec3 c1_0 = vec3(-1.1000000238418579, 0.69999998807907104, 0.20000000298023224);
    float s1_0 = sphHit_0(ro_2, rd_1, c1_0, 0.69999998807907104);
    if(s1_0 > 0.0)
    {
        _S3 = s1_0 < (h_1.t_0);
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s1_0;
        h_1.id_0 = 1.0;
        vec3 _S4 = ro_2 + rd_1 * s1_0;
        h_1.p_0 = _S4;
        h_1.n_0 = (_S4 - c1_0) / 0.69999998807907104;
    }
    vec3 c2_0 = vec3(0.60000002384185791 + 0.30000001192092896 * sin(t_1 * 0.60000002384185791), 0.55000001192092896, -0.80000001192092896);
    float s2_0 = sphHit_0(ro_2, rd_1, c2_0, 0.55000001192092896);
    if(s2_0 > 0.0)
    {
        _S3 = s2_0 < (h_1.t_0);
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s2_0;
        h_1.id_0 = 2.0;
        vec3 _S5 = ro_2 + rd_1 * s2_0;
        h_1.p_0 = _S5;
        h_1.n_0 = (_S5 - c2_0) / 0.55000001192092896;
    }
    const vec3 c3_0 = vec3(1.5, 0.40000000596046448, 0.80000001192092896);
    float s3_0 = sphHit_0(ro_2, rd_1, c3_0, 0.40000000596046448);
    if(s3_0 > 0.0)
    {
        _S3 = s3_0 < (h_1.t_0);
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s3_0;
        h_1.id_0 = 3.0;
        vec3 _S6 = ro_2 + rd_1 * s3_0;
        h_1.p_0 = _S6;
        h_1.n_0 = (_S6 - c3_0) / 0.40000000596046448;
    }
    if((h_1.id_0) == 0.0)
    {
        h_1.p_0 = ro_2 + rd_1 * h_1.t_0;
    }
    return h_1;
}

vec3 studioSky_0(vec3 rd_2)
{
    float _S7 = rd_2.y;
    vec3 _S8 = mix(vec3(0.55000001192092896, 0.62000000476837158, 0.72000002861022949), vec3(0.15999999642372131, 0.25999999046325684, 0.47999998927116394), vec3(saturate_1(_S7 * 1.3999999761581421)));
    vec3 c_2;
    if(_S7 < 0.0)
    {
        c_2 = vec3(0.30000001192092896, 0.28999999165534973, 0.2800000011920929);
    }
    else
    {
        c_2 = _S8;
    }
    return c_2;
}

float sphShadow_0(vec3 p_1, vec3 l_0, float t_2)
{
    vec3 o_0 = p_1 + l_0 * 0.0099999997764825821;
    float sh_0;
    if((sphHit_0(o_0, l_0, vec3(-1.1000000238418579, 0.69999998807907104, 0.20000000298023224), 0.69999998807907104)) > 0.0)
    {
        sh_0 = 0.0;
    }
    else
    {
        sh_0 = 1.0;
    }
    if((sphHit_0(o_0, l_0, vec3(0.60000002384185791 + 0.30000001192092896 * sin(t_2 * 0.60000002384185791), 0.55000001192092896, -0.80000001192092896), 0.55000001192092896)) > 0.0)
    {
        sh_0 = 0.0;
    }
    if((sphHit_0(o_0, l_0, vec3(1.5, 0.40000000596046448, 0.80000001192092896), 0.40000000596046448)) > 0.0)
    {
        sh_0 = 0.0;
    }
    return sh_0;
}

float modf1_0(float x_2, float y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
}

vec3 floorCheck_0(vec3 p_2)
{
    return mix(vec3(0.62000000476837158, 0.60000002384185791, 0.56000000238418579), vec3(0.30000001192092896, 0.30000001192092896, 0.31999999284744263), vec3(modf1_0(floor(p_2.x) + floor(p_2.z), 2.0)));
}

vec3 studioAlbedo_0(vec3 p_3, float id_1)
{
    if(id_1 < 0.5)
    {
        return floorCheck_0(p_3);
    }
    if(id_1 < 1.5)
    {
        return vec3(0.85000002384185791, 0.2199999988079071, 0.15999999642372131);
    }
    if(id_1 < 2.5)
    {
        return vec3(0.92000001668930054, 0.75, 0.2199999988079071);
    }
    return vec3(0.18000000715255737, 0.55000001192092896, 0.77999997138977051);
}

vec3 studioColour_0(vec3 ro_3, vec3 rd_3, float t_3, out float depth_0)
{
    Hit_0 h_2 = studioHit_0(ro_3, rd_3, t_3);
    depth_0 = h_2.t_0;
    if((h_2.id_0) < 0.0)
    {
        depth_0 = 1.0e+09;
        return studioSky_0(rd_3) * 1.2000000476837158;
    }
    vec3 l_1 = normalize(vec3(0.5, 0.85000002384185791, 0.34999999403953552));
    vec3 _S9 = h_2.p_0 + h_2.n_0 * 0.0020000000949949026;
    float sh_1 = sphShadow_0(_S9, l_1, t_3);
    vec3 col_0 = studioAlbedo_0(h_2.p_0, h_2.id_0) * (0.18000000715255737 + 0.81999999284744263 * saturate_1(dot(h_2.n_0, l_1)) * sh_1) + pow(saturate_1(dot(h_2.n_0, normalize(l_1 - rd_3))), 48.0) * sh_1 * 0.5;
    vec3 col_1;
    if((h_2.id_0) > 2.5)
    {
        vec3 rr_0 = reflect(rd_3, h_2.n_0);
        Hit_0 h2_0 = studioHit_0(_S9, rr_0, t_3);
        if((h2_0.id_0) < 0.0)
        {
            col_1 = studioSky_0(rr_0);
        }
        else
        {
            col_1 = studioAlbedo_0(h2_0.p_0, h2_0.id_0) * (0.20000000298023224 + 0.80000001192092896 * saturate_1(dot(h2_0.n_0, l_1)));
        }
        col_1 = mix(col_0, col_1, vec3(0.55000001192092896));
    }
    else
    {
        col_1 = col_0;
    }
    return col_1;
}

float hash21_0(vec2 p_4)
{
    float _S10 = p_4.x;
    vec3 q_0 = fract(vec3(_S10, p_4.y, _S10) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(vec2 p_5)
{
    vec2 i_0 = floor(p_5);
    vec2 f_1 = fract(p_5);
    vec2 u_1 = f_1 * f_1 * (3.0 - 2.0 * f_1);
    float _S11 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2(1.0, 0.0)), _S11), mix(hash21_0(i_0 + vec2(0.0, 1.0)), hash21_0(i_0 + vec2(1.0, 1.0)), _S11), u_1.y);
}

vec2 rot_0(vec2 p_6, float a_0)
{
    float c_3 = cos(a_0);
    float s_0 = sin(a_0);
    float _S12 = p_6.x;
    float _S13 = p_6.y;
    return vec2(c_3 * _S12 - s_0 * _S13, s_0 * _S12 + c_3 * _S13);
}

float fbm_0(vec2 p_7)
{
    vec2 _S14 = p_7;
    int i_1 = 0;
    float a_1 = 0.5;
    float s_1 = 0.0;
    for(;;)
    {
        if(i_1 < 5)
        {
        }
        else
        {
            break;
        }
        float s_2 = s_1 + a_1 * vnoise_0(_S14);
        vec2 _S15 = rot_0(_S14, 0.5) * 2.0199999809265137 + 17.0;
        float a_2 = a_1 * 0.5;
        int _S16 = i_1 + 1;
        _S14 = _S15;
        i_1 = _S16;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

vec3 ssrProject_0(vec3 p_8, vec3 ro_4, vec2 res_0, out float depth_1)
{
    vec3 fw_0 = normalize(vec3(0.10000000149011612, 0.5, 0.0) - ro_4);
    vec3 rt_0 = normalize(cross(vec3(0.0, 1.0, 0.0), fw_0));
    vec3 rel_0 = p_8 - ro_4;
    float _S17 = dot(rel_0, rt_0);
    float _S18 = dot(rel_0, cross(fw_0, rt_0));
    float _S19 = dot(rel_0, fw_0);
    depth_1 = _S19;
    return vec3((vec2(_S17, _S18) / _S19 * 1.7999999523162842 * res_0.y + res_0) * 0.5, _S19);
}

float viewDepth_0(vec2 frag_0, vec2 res_1, vec3 ro_5, float t_4)
{
    const vec3 _S20 = vec3(0.10000000149011612, 0.5, 0.0);
    vec3 rd_4 = lookDir_0(ro_5, _S20, camRay_0((2.0 * frag_0 - res_1) / res_1.y, 1.7999999523162842));
    float d_0;
    vec3 _S21 = studioColour_0(ro_5, rd_4, t_4, d_0);
    vec3 fw_1 = normalize(_S20 - ro_5);
    float _S22;
    if(d_0 > 1.0e+08)
    {
        _S22 = 1.0e+09;
    }
    else
    {
        _S22 = d_0 * dot(rd_4, fw_1);
    }
    return _S22;
}

mat3x3 lookAt_0(vec3 ro_6, vec3 ta_1)
{
    vec3 f_2 = normalize(ta_1 - ro_6);
    vec3 r_2 = normalize(cross(vec3(0.0, 1.0, 0.0), f_2));
    return mat3x3(r_2, cross(f_2, r_2), f_2);
}

vec3 studioPixel_0(vec2 frag_1, vec2 res_2, float t_5, out float depth_2)
{
    const vec3 ro_7 = vec3(0.0, 2.0, 5.1999998092651367);
    vec3 _S23 = studioColour_0(ro_7, (((camRay_0((2.0 * frag_1 - res_2) / res_2.y, 1.7999999523162842)) * (lookAt_0(ro_7, vec3(0.10000000149011612, 0.5, 0.0))))), t_5, depth_2);
    return _S23;
}

vec3 tonemap_0(vec3 c_4)
{
    vec3 _S24 = max(c_4, vec3(0.0));
    return _S24 / (1.0 + _S24);
}

vec3 gammaOut_0(vec3 c_5)
{
    return pow(saturate_0(c_5), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_3, float time_1)
{
    float hitT_0;
    const vec3 ro_8 = vec3(0.0, 2.0, 5.1999998092651367);
    vec3 rd_5 = lookDir_0(ro_8, vec3(0.10000000149011612, 0.5, 0.0), camRay_0((2.0 * fragCoord_0 - res_3) / res_3.y, 1.7999999523162842));
    float d_1;
    vec3 col_2 = studioColour_0(ro_8, rd_5, time_1, d_1);
    Hit_0 h_3 = studioHit_0(ro_8, rd_5, time_1);
    bool _S25;
    if((h_3.id_0) >= -0.5)
    {
        _S25 = (h_3.id_0) < 0.5;
    }
    else
    {
        _S25 = false;
    }
    vec3 col_3;
    if(_S25)
    {
        const vec3 n_1 = vec3(0.0, 1.0, 0.0);
        float rough_0 = (fbm_0(h_3.p_0.xz * 2.0) - 0.5) * 0.059999998658895493;
        vec3 rr_1 = normalize(reflect(rd_5, n_1) + vec3(rough_0, 0.0, rough_0 * 0.69999998807907104));
        float prev_0 = 0.0;
        int i_2 = 0;
        float t_6 = 0.079999998211860657;
        float step0_0 = 0.079999998211860657;
        for(;;)
        {
            if(i_2 < 60)
            {
            }
            else
            {
                hitT_0 = -1.0;
                break;
            }
            float sd_0;
            vec3 sp_0 = ssrProject_0(h_3.p_0 + rr_1 * t_6, ro_8, res_3, sd_0);
            float sceneD_0 = viewDepth_0(sp_0.xy, res_3, ro_8, time_1);
            if(sd_0 > sceneD_0)
            {
                _S25 = sceneD_0 > 0.0;
            }
            else
            {
                _S25 = false;
            }
            bool _S26;
            if(_S25)
            {
                _S26 = (sd_0 - sceneD_0) < 0.60000002384185791;
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                hitT_0 = t_6;
                break;
            }
            float t_7 = t_6 + step0_0;
            float step0_1 = step0_0 * 1.059999942779541;
            int _S27 = i_2 + 1;
            prev_0 = t_6;
            t_6 = t_7;
            i_2 = _S27;
            step0_0 = step0_1;
        }
        if(hitT_0 > 0.0)
        {
            float a_3 = prev_0;
            float b_1 = hitT_0;
            i_2 = 0;
            for(;;)
            {
                if(i_2 < 6)
                {
                }
                else
                {
                    break;
                }
                float mid_0 = 0.5 * (a_3 + b_1);
                float sd_1;
                vec3 sp_1 = ssrProject_0(h_3.p_0 + rr_1 * mid_0, ro_8, res_3, sd_1);
                if(sd_1 > (viewDepth_0(sp_1.xy, res_3, ro_8, time_1)))
                {
                    b_1 = mid_0;
                }
                else
                {
                    a_3 = mid_0;
                }
                i_2 = i_2 + 1;
            }
            float sd_2;
            vec2 _S28 = ssrProject_0(h_3.p_0 + rr_1 * b_1, ro_8, res_3, sd_2).xy;
            vec2 suv_0 = _S28 / res_3;
            float _S29 = suv_0.x;
            float _S30 = suv_0.y;
            float dd_0;
            col_3 = mix(col_2, studioPixel_0(_S28, res_3, time_1, dd_0) * 0.89999997615814209, vec3(0.85000002384185791 * (smoothstep(0.0, 0.079999998211860657, _S29) * smoothstep(0.0, 0.079999998211860657, 1.0 - _S29) * smoothstep(0.0, 0.079999998211860657, _S30) * smoothstep(0.0, 0.079999998211860657, 1.0 - _S30)) * (0.55000001192092896 + 0.44999998807907104 * (0.25 + 0.75 * pow(1.0 - saturate_1(dot(- rd_5, n_1)), 3.0)))));
        }
        else
        {
            col_3 = col_2;
        }
    }
    else
    {
        col_3 = col_2;
    }
    return vec4(gammaOut_0(tonemap_0(col_3 * 1.2000000476837158)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S31 = gl_FragCoord.x;
    float _S32;
    if((u_0.flipY_0) > 0.5)
    {
        _S32 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S32 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S31, _S32), u_0.resolution_0, u_0.time_0);
    return;
}

