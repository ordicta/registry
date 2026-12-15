#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 hash22_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(float2 p_1)
{
    float _S2 = p_1.x;
    float3 q_2 = fract(float3(_S2, p_1.y, _S2) * float3(0.1031000018119812f) );
    float3 q_3 = q_2 + float3(dot(q_2, q_2.yzx + float3(33.330001831054688f) )) ;
    return fract((q_3.x + q_3.y) * q_3.z);
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 p_2 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 _S3 = float3(0.05000000074505806f, 0.059999998658895493f, 0.090000003576278687f);
    float2 cam_0 = float2(0.0f, -0.85000002384185791f);
    float ang_0 = 1.5707999467849731f + 0.5f * sin(time_0 * 0.30000001192092896f);
    float _S4 = cos(ang_0);
    float _S5 = sin(ang_0);
    float2 fwd_0 = float2(_S4, _S5);
    float2 side_0 = float2(- _S5, _S4);
    float2 rel_0 = p_2 - cam_0;
    float along_0 = dot(rel_0, fwd_0);
    float across_0 = dot(rel_0, side_0);
    bool _S6 = along_0 > 0.10000000149011612f;
    bool inside_0;
    if(_S6)
    {
        inside_0 = along_0 < 1.8999999761581421f;
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = (abs(across_0)) < (along_0 * tan(0.5f));
    }
    else
    {
        inside_0 = false;
    }
    float3 col_0;
    if(inside_0)
    {
        col_0 = float3(0.090000003576278687f, 0.11999999731779099f, 0.15999999642372131f);
    }
    else
    {
        col_0 = _S3;
    }
    float2 _S7 = float2(0.5f) ;
    float2 g_0 = abs(fract(p_2 * float2(6.0f) ) - _S7);
    float3 col_1 = col_0 + float3((0.02500000037252903f * smoothstep(0.039999999105930328f, 0.0f, min(g_0.x, g_0.y)))) ;
    float _S8 = tan(0.5f);
    float _S9 = along_0 * _S8;
    float _S10 = cos(0.5f);
    float dl_0 = abs(across_0 + _S9) * _S10;
    float dr_0 = abs(across_0 - _S9) * _S10;
    bool _S11 = along_0 > 0.0f;
    if(_S11)
    {
        if(dl_0 < 0.0060000000521540642f)
        {
            inside_0 = true;
        }
        else
        {
            inside_0 = dr_0 < 0.0060000000521540642f;
        }
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = float3(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f);
    }
    else
    {
        col_0 = col_1;
    }
    if(_S6)
    {
        inside_0 = (abs(along_0 - 0.10000000149011612f)) < 0.0060000000521540642f;
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = (abs(across_0)) < (0.10000000149011612f * _S8);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = float3(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f);
    }
    if(_S11)
    {
        inside_0 = (abs(along_0 - 1.8999999761581421f)) < 0.0060000000521540642f;
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = (abs(across_0)) < (1.8999999761581421f * _S8);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = float3(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f);
    }
    float2 _S12 = float2(7.0f) ;
    float2 cell_0 = floor(p_2 * _S12);
    float2 oc_0 = (cell_0 + _S7 + (hash22_0(cell_0) - _S7) * _S7) / _S12;
    float radius_0 = 0.035000000149011612f + 0.019999999552965164f * hash21_0(cell_0 + float2(3.0f) );
    float2 orel_0 = oc_0 - cam_0;
    float oa_0 = dot(orel_0, fwd_0);
    float ox_0 = dot(orel_0, side_0);
    float _S13 = oa_0 * _S8;
    float _S14 = max(max(- (ox_0 + _S13) * _S10, (ox_0 - _S13) * _S10), max(0.10000000149011612f - oa_0, oa_0 - 1.8999999761581421f));
    float3 oc3_0;
    if(_S14 < (- radius_0))
    {
        oc3_0 = float3(0.30000001192092896f, 0.89999997615814209f, 0.40000000596046448f);
    }
    else
    {
        if(_S14 < radius_0)
        {
            oc3_0 = float3(0.94999998807907104f, 0.80000001192092896f, 0.25f);
        }
        else
        {
            oc3_0 = float3(0.2800000011920929f, 0.2800000011920929f, 0.31999999284744263f);
        }
    }
    float dist_0 = length(p_2 - oc_0);
    if((length(orel_0)) > 0.079999998211860657f)
    {
        col_0 = mix(col_0, oc3_0, float3(smoothstep(radius_0, radius_0 - 0.0060000000521540642f, dist_0)) );
    }
    if((length(rel_0)) < 0.045000001788139343f)
    {
        col_0 = float3(0.94999998807907104f, 0.40000000596046448f, 0.30000001192092896f);
    }
    return float4(col_0, 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S15 = pos_0.x;
    float _S16;
    if((u_1->flipY_0) > 0.5f)
    {
        _S16 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S16 = pos_0.y;
    }
    pixelOutput_0 _S17 = { shade_0(float2(_S15, _S16), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S17;
}

