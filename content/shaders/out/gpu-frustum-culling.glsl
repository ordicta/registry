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

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 p_2 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 _S3 = vec3(0.05000000074505806, 0.059999998658895493, 0.090000003576278687);
    const vec2 cam_0 = vec2(0.0, -0.85000002384185791);
    float ang_0 = 1.5707999467849731 + 0.5 * sin(time_1 * 0.30000001192092896);
    float _S4 = cos(ang_0);
    float _S5 = sin(ang_0);
    vec2 fwd_0 = vec2(_S4, _S5);
    vec2 side_0 = vec2(- _S5, _S4);
    vec2 rel_0 = p_2 - cam_0;
    float along_0 = dot(rel_0, fwd_0);
    float across_0 = dot(rel_0, side_0);
    bool _S6 = along_0 > 0.10000000149011612;
    bool inside_0;
    if(_S6)
    {
        inside_0 = along_0 < 1.8999999761581421;
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = (abs(across_0)) < (along_0 * tan(0.5));
    }
    else
    {
        inside_0 = false;
    }
    vec3 col_0;
    if(inside_0)
    {
        col_0 = vec3(0.090000003576278687, 0.11999999731779099, 0.15999999642372131);
    }
    else
    {
        col_0 = _S3;
    }
    vec2 g_0 = abs(fract(p_2 * 6.0) - 0.5);
    vec3 col_1 = col_0 + 0.02500000037252903 * smoothstep(0.039999999105930328, 0.0, min(g_0.x, g_0.y));
    float _S7 = tan(0.5);
    float _S8 = along_0 * _S7;
    float _S9 = cos(0.5);
    float dl_0 = abs(across_0 + _S8) * _S9;
    float dr_0 = abs(across_0 - _S8) * _S9;
    bool _S10 = along_0 > 0.0;
    if(_S10)
    {
        if(dl_0 < 0.0060000000521540642)
        {
            inside_0 = true;
        }
        else
        {
            inside_0 = dr_0 < 0.0060000000521540642;
        }
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = vec3(0.89999997615814209, 0.89999997615814209, 0.94999998807907104);
    }
    else
    {
        col_0 = col_1;
    }
    if(_S6)
    {
        inside_0 = (abs(along_0 - 0.10000000149011612)) < 0.0060000000521540642;
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = (abs(across_0)) < (0.10000000149011612 * _S7);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = vec3(0.89999997615814209, 0.89999997615814209, 0.94999998807907104);
    }
    else
    {
    }
    if(_S10)
    {
        inside_0 = (abs(along_0 - 1.8999999761581421)) < 0.0060000000521540642;
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = (abs(across_0)) < (1.8999999761581421 * _S7);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = vec3(0.89999997615814209, 0.89999997615814209, 0.94999998807907104);
    }
    else
    {
    }
    vec2 cell_0 = floor(p_2 * 7.0);
    vec2 oc_0 = (cell_0 + 0.5 + (hash22_0(cell_0) - 0.5) * 0.5) / 7.0;
    float radius_0 = 0.035000000149011612 + 0.019999999552965164 * hash21_0(cell_0 + 3.0);
    vec2 orel_0 = oc_0 - cam_0;
    float oa_0 = dot(orel_0, fwd_0);
    float ox_0 = dot(orel_0, side_0);
    float _S11 = oa_0 * _S7;
    float _S12 = max(max(- (ox_0 + _S11) * _S9, (ox_0 - _S11) * _S9), max(0.10000000149011612 - oa_0, oa_0 - 1.8999999761581421));
    vec3 oc3_0;
    if(_S12 < (- radius_0))
    {
        oc3_0 = vec3(0.30000001192092896, 0.89999997615814209, 0.40000000596046448);
    }
    else
    {
        if(_S12 < radius_0)
        {
            oc3_0 = vec3(0.94999998807907104, 0.80000001192092896, 0.25);
        }
        else
        {
            oc3_0 = vec3(0.2800000011920929, 0.2800000011920929, 0.31999999284744263);
        }
    }
    float dist_0 = length(p_2 - oc_0);
    if((length(orel_0)) > 0.079999998211860657)
    {
        col_0 = mix(col_0, oc3_0, vec3(smoothstep(radius_0, radius_0 - 0.0060000000521540642, dist_0)));
    }
    else
    {
    }
    if((length(rel_0)) < 0.045000001788139343)
    {
        col_0 = vec3(0.94999998807907104, 0.40000000596046448, 0.30000001192092896);
    }
    else
    {
    }
    return vec4(col_0, 1.0);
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

