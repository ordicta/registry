#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 caScene_0(float2 p_0, float t_0)
{
    float r_0 = length(p_0);
    float2 _S1 = float2(0.5f) ;
    float2 g_0 = abs(fract(p_0 * float2(2.0f)  + _S1) - _S1);
    return mix(float3(0.039999999105930328f, 0.039999999105930328f, 0.059999998658895493f) + float3(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f) * float3(smoothstep(0.059999998658895493f, 0.0f, abs(fract(r_0 * 4.0f - t_0 * 0.30000001192092896f) - 0.5f) - 0.30000001192092896f))  * float3(0.80000001192092896f) , float3(1.0f, 0.80000001192092896f, 0.20000000298023224f), float3((step(0.5f, fract(atan2(p_0.y, p_0.x) / 6.2831854820251465f * 24.0f + t_0 * 0.05000000074505806f)) * smoothstep(0.20000000298023224f, 0.25f, r_0) * smoothstep(1.6000000238418579f, 1.5f, r_0) * 0.34999999403953552f)) ) + float3((smoothstep(0.029999999329447746f, 0.0f, min(g_0.x, g_0.y)) * 0.25f)) ;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = fragCoord_0 / res_0;
    float2 _S2 = float2(2.0f) ;
    float2 _S3 = float2(res_0.y) ;
    float2 p_1 = (_S2 * fragCoord_0 - res_0) / _S3;
    float2 fromC_0 = uv_0 - float2(0.5f) ;
    thread float3 col_0;
    float2 _S4 = fromC_0 * float2(((0.02500000037252903f + 0.019999999552965164f * sin(time_0 * 0.69999998807907104f)) * dot(fromC_0, fromC_0) * 4.0f)) ;
    col_0.x = caScene_0((_S2 * (uv_0 + _S4) * res_0 - res_0) / _S3, time_0).x;
    col_0.y = caScene_0(p_1, time_0).y;
    col_0.z = caScene_0((_S2 * (uv_0 - _S4) * res_0 - res_0) / _S3, time_0).z;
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
    float _S5 = pos_0.x;
    float _S6;
    if((u_1->flipY_0) > 0.5f)
    {
        _S6 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S6 = pos_0.y;
    }
    pixelOutput_0 _S7 = { shade_0(float2(_S5, _S6), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S7;
}

