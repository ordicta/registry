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

mat3x3 lookAt_0(vec3 ro_0, vec3 ta_0)
{
    vec3 f_0 = normalize(ta_0 - ro_0);
    vec3 r_0 = normalize(cross(vec3(0.0, 1.0, 0.0), f_0));
    return mat3x3(r_0, cross(f_0, r_0), f_0);
}

vec3 camRay_0(vec2 uv_0, float fov_0)
{
    return normalize(vec3(uv_0, fov_0));
}

float sphHit_0(vec3 ro_1, vec3 rd_0, vec3 c_0, float r_1)
{
    vec3 oc_0 = ro_1 - c_0;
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
    vec3 c_1;
    if(_S7 < 0.0)
    {
        c_1 = vec3(0.30000001192092896, 0.28999999165534973, 0.2800000011920929);
    }
    else
    {
        c_1 = _S8;
    }
    return c_1;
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

vec3 studioPixel_0(vec2 frag_0, vec2 res_0, float t_4, out float depth_1)
{
    const vec3 ro_4 = vec3(0.0, 2.0, 5.1999998092651367);
    vec3 _S10 = studioColour_0(ro_4, (((camRay_0((2.0 * frag_0 - res_0) / res_0.y, 1.7999999523162842)) * (lookAt_0(ro_4, vec3(0.10000000149011612, 0.5, 0.0))))), t_4, depth_1);
    return _S10;
}

float hash21_0(vec2 p_4)
{
    float _S11 = p_4.x;
    vec3 q_0 = fract(vec3(_S11, p_4.y, _S11) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float aoAt_0(vec2 frag_1, vec2 res_1, float t_5)
{
    float dc_0;
    vec3 _S12 = studioPixel_0(frag_1, res_1, t_5, dc_0);
    if(dc_0 > 1.0e+08)
    {
        return 1.0;
    }
    float _S13 = 40.0 * (5.0 / dc_0) * res_1.y / 270.0;
    float _S14 = hash21_0(frag_1) * 6.2831854820251465;
    int i_0 = 0;
    float occ_0 = 0.0;
    for(;;)
    {
        if(i_0 < 24)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float a_0 = fi_0 * 2.3999629020690918 + _S14;
        float ds_0;
        vec3 _S15 = studioPixel_0(frag_1 + vec2(cos(a_0), sin(a_0)) * (_S13 * sqrt((fi_0 + 0.5) / 24.0)), res_1, t_5, ds_0);
        float occ_1 = occ_0 + step(0.014999999664723873 * dc_0, dc_0 - ds_0) * smoothstep(0.0, 1.0, 0.60000002384185791 * dc_0 / (abs(dc_0 - ds_0) * 8.0 + 0.0010000000474974513));
        i_0 = i_0 + 1;
        occ_0 = occ_1;
    }
    return 1.0 - occ_0 / 24.0 * 0.94999998807907104;
}

vec3 lookDir_0(vec3 ro_5, vec3 ta_1, vec3 c_2)
{
    vec3 f_1 = normalize(ta_1 - ro_5);
    vec3 r_2 = normalize(cross(vec3(0.0, 1.0, 0.0), f_1));
    return normalize(r_2 * c_2.x + cross(f_1, r_2) * c_2.y + f_1 * c_2.z);
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_2, float time_1)
{
    int y_1 = -1;
    float ao_0 = 0.0;
    for(;;)
    {
        if(y_1 <= 1)
        {
        }
        else
        {
            break;
        }
        int x_3 = -1;
        for(;;)
        {
            if(x_3 <= 1)
            {
            }
            else
            {
                break;
            }
            float ao_1 = ao_0 + aoAt_0(fragCoord_0 + vec2(float(x_3), float(y_1)) * 1.5, res_2, time_1);
            x_3 = x_3 + 1;
            ao_0 = ao_1;
        }
        y_1 = y_1 + 1;
    }
    float ao_2 = ao_0 / 9.0;
    const vec3 ro_6 = vec3(0.0, 2.0, 5.1999998092651367);
    vec3 rd_4 = lookDir_0(ro_6, vec3(0.10000000149011612, 0.5, 0.0), camRay_0((2.0 * fragCoord_0 - res_2) / res_2.y, 1.7999999523162842));
    Hit_0 h_3 = studioHit_0(ro_6, rd_4, time_1);
    vec3 col_2;
    if((h_3.id_0) < 0.0)
    {
        col_2 = studioSky_0(rd_4);
    }
    else
    {
        col_2 = studioAlbedo_0(h_3.p_0, h_3.id_0) * (0.34999999403953552 + 0.64999997615814209 * saturate_1(h_3.n_0.y * 0.5 + 0.5)) * pow(saturate_1(ao_2), 2.5);
    }
    return vec4(gammaOut_0(col_2), 1.0);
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

