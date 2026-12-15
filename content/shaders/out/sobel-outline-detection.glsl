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
float saturate_0(float x_0)
{
    return clamp(x_0, 0.0, 1.0);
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
    vec3 _S8 = mix(vec3(0.55000001192092896, 0.62000000476837158, 0.72000002861022949), vec3(0.15999999642372131, 0.25999999046325684, 0.47999998927116394), vec3(saturate_0(_S7 * 1.3999999761581421)));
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

float modf1_0(float x_1, float y_0)
{
    return x_1 - y_0 * floor(x_1 / y_0);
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
    vec3 col_0 = studioAlbedo_0(h_2.p_0, h_2.id_0) * (0.18000000715255737 + 0.81999999284744263 * saturate_0(dot(h_2.n_0, l_1)) * sh_1) + pow(saturate_0(dot(h_2.n_0, normalize(l_1 - rd_3))), 48.0) * sh_1 * 0.5;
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
            col_1 = studioAlbedo_0(h2_0.p_0, h2_0.id_0) * (0.20000000298023224 + 0.80000001192092896 * saturate_0(dot(h2_0.n_0, l_1)));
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

float sobelSample_0(vec2 f_1, vec2 res_1, float t_5, out float depth_2)
{
    vec3 c_2 = studioPixel_0(f_1, res_1, t_5, depth_2);
    return dot(c_2, vec3(0.29899999499320984, 0.58700001239776611, 0.11400000005960464));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_2, float time_1)
{
    float _S11 = res_2.y / 270.0 * 1.2000000476837158;
    float  lum_0[9];
    float  dep_0[9];
    int y_1 = -1;
    int k_0 = 0;
    for(;;)
    {
        if(y_1 <= 1)
        {
        }
        else
        {
            break;
        }
        int x_2 = -1;
        for(;;)
        {
            if(x_2 <= 1)
            {
            }
            else
            {
                break;
            }
            int _S12 = k_0;
            float dd_0;
            float _S13 = sobelSample_0(fragCoord_0 + vec2(float(x_2), float(y_1)) * _S11, res_2, time_1, dd_0);
            lum_0[_S12] = _S13;
            dep_0[k_0] = min(dd_0, 30.0);
            int _S14 = k_0 + 1;
            x_2 = x_2 + 1;
            k_0 = _S14;
        }
        y_1 = y_1 + 1;
    }
    float gx_0 = - lum_0[0] - 2.0 * lum_0[3] - lum_0[6] + lum_0[2] + 2.0 * lum_0[5] + lum_0[8];
    float gy_0 = - lum_0[0] - 2.0 * lum_0[1] - lum_0[2] + lum_0[6] + 2.0 * lum_0[7] + lum_0[8];
    float dx_0 = - dep_0[0] - 2.0 * dep_0[3] - dep_0[6] + dep_0[2] + 2.0 * dep_0[5] + dep_0[8];
    float dy_0 = - dep_0[0] - 2.0 * dep_0[1] - dep_0[2] + dep_0[6] + 2.0 * dep_0[7] + dep_0[8];
    return vec4(mix(vec3(0.95999997854232788, 0.93999999761581421, 0.87999999523162842) * (0.92000001668930054 + 0.079999998211860657 * lum_0[4]), vec3(0.079999998211860657, 0.070000000298023224, 0.11999999731779099), vec3(smoothstep(0.11999999731779099, 0.30000001192092896, max(sqrt(gx_0 * gx_0 + gy_0 * gy_0), sqrt(dx_0 * dx_0 + dy_0 * dy_0) / max(dep_0[4], 1.0) * 3.0)))), 1.0);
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

