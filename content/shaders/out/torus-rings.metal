#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 rot_0(float2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float sdTorus_0(float3 p_1, float2 t_0)
{
    return length(float2(length(p_1.xz) - t_0.x, p_1.y)) - t_0.y;
}

float mapT_0(float3 p_2, float time_0)
{
    thread float3 a_1 = p_2;
    a_1.xy = rot_0(p_2.xy, time_0 * 0.69999998807907104f);
    a_1.yz = rot_0(a_1.yz, time_0 * 0.5f);
    thread float3 b_0 = p_2;
    b_0.yz = rot_0(p_2.yz, 1.5700000524520874f + time_0 * 0.60000002384185791f);
    b_0.xz = rot_0(b_0.xz, time_0 * 0.40000000596046448f);
    thread float3 c_1 = p_2;
    c_1.xz = rot_0(p_2.xz, time_0 * 0.30000001192092896f);
    c_1.xy = rot_0(c_1.xy, 1.5700000524520874f - time_0 * 0.80000001192092896f);
    return min(min(sdTorus_0(a_1, float2(1.0f, 0.11999999731779099f)), sdTorus_0(b_0, float2(0.75f, 0.11999999731779099f))), sdTorus_0(c_1, float2(0.5f, 0.11999999731779099f)));
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float hit_0;
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(0.0f, 0.0f, 3.5f);
    float3 rd_0 = normalize(float3(uv_0, -1.7000000476837158f));
    int i_0 = int(0);
    float t_1 = 0.0f;
    for(;;)
    {
        if(i_0 < int(80))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float d_0 = mapT_0(ro_0 + rd_0 * float3(t_1) , time_1);
        if(d_0 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float t_2 = t_1 + d_0;
        if(t_2 > 10.0f)
        {
            hit_0 = 0.0f;
            t_1 = t_2;
            break;
        }
        i_0 = i_0 + int(1);
        t_1 = t_2;
    }
    float3 _S3 = float3(0.039999999105930328f, 0.039999999105930328f, 0.070000000298023224f) + float3((0.05000000074505806f * uv_0.y)) ;
    float3 col_0;
    if(hit_0 > 0.5f)
    {
        float3 p_3 = ro_0 + rd_0 * float3(t_1) ;
        float3 _S4 = float3(0.0010000000474974513f, 0.0f, 0.0f);
        float3 _S5 = float3(0.0f, 0.0010000000474974513f, 0.0f);
        float3 _S6 = float3(0.0f, 0.0f, 0.0010000000474974513f);
        float3 n_0 = normalize(float3(mapT_0(p_3 + _S4, time_1) - mapT_0(p_3 - _S4, time_1), mapT_0(p_3 + _S5, time_1) - mapT_0(p_3 - _S5, time_1), mapT_0(p_3 + _S6, time_1) - mapT_0(p_3 - _S6, time_1)));
        float3 l_0 = normalize(float3(0.5f, 0.80000001192092896f, 0.60000002384185791f));
        col_0 = mix(float3(0.10000000149011612f, 0.079999998211860657f, 0.059999998658895493f), float3(0.80000001192092896f, 0.85000002384185791f, 1.0f), float3(saturate(reflect(rd_0, n_0).y * 0.5f + 0.5f)) ) * float3(0.69999998807907104f)  + float3(1.0f, 0.89999997615814209f, 0.80000001192092896f) * float3(pow(saturate(dot(n_0, normalize(l_0 - rd_0))), 80.0f))  + float3((0.15000000596046448f * saturate(dot(n_0, l_0)))) ;
    }
    else
    {
        col_0 = _S3;
    }
    return float4(gammaOut_0(col_0), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_2;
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
    float _S7 = pos_0.x;
    float _S8;
    if((u_1->flipY_0) > 0.5f)
    {
        _S8 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    pixelOutput_0 _S9 = { shade_0(float2(_S7, _S8), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_2) };
    return _S9;
}

